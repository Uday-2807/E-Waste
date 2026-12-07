import React, {
  createContext,
  useContext,
  useState,
  useEffect
} from "react";

import { supabase } from "../lib/supabaseClient.js";
import { activateCartForUser } from "../services/marketplaceService.js";

import {
  setItem,
  removeItem,
  STORAGE_KEYS
} from "../services/storageService.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const mapSessionUser = async (authUser) => {
    if (!supabase || !authUser) {
      throw new Error("Supabase session is unavailable.");
    }

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("id, email, full_name, role, organization, requested_role")
      .eq("id", authUser.id)
      .maybeSingle();

    if (error) throw error;

    if (!profile) {
      throw new Error("Your account profile was not found.");
    }

    return {
      id: authUser.id,
      email: authUser.email,
      name: profile.full_name || authUser.email?.split("@")[0] || "User",
      role: profile.role || "Customer",
      requestedRole: profile.requested_role || null,
      organization: profile.organization || null,
      isDemoSession: false,
      loggedInAt: new Date().toISOString()
    };
  };

  useEffect(() => {
    let mounted = true;
    let requestId = 0;

    if (!supabase) {
      setLoading(false);
      return undefined;
    }

    const loadUser = async (authUser) => {
      const currentRequest = ++requestId;

      try {
        const sessionUser = await mapSessionUser(authUser);

        if (mounted && currentRequest === requestId) {
          activateCartForUser(sessionUser.id);
          setUser(sessionUser);
          setItem(STORAGE_KEYS.AUTH_USER, sessionUser);
        }
      } catch (error) {
        console.error("Profile loading failed:", error);

        if (mounted && currentRequest === requestId) {
          setUser(null);
          removeItem(STORAGE_KEYS.AUTH_USER);
        }
      } finally {
        if (mounted && currentRequest === requestId) {
          setLoading(false);
        }
      }
    };

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((event, session) => {
      Promise.resolve().then(() => {
        if (!mounted) return;

        if (event === "SIGNED_OUT" || !session?.user) {
          requestId++;
          activateCartForUser(null);
          setUser(null);
          removeItem(STORAGE_KEYS.AUTH_USER);
          setLoading(false);
          return;
        }

        if (
          event === "INITIAL_SESSION" ||
          event === "SIGNED_IN" ||
          event === "TOKEN_REFRESHED" ||
          event === "USER_UPDATED"
        ) {
          loadUser(session.user);
        }
      });
    });

    return () => {
      mounted = false;
      requestId++;
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email, password) => {
    if (!supabase) {
      return { success: false, error: "Supabase is not configured." };
    }

    const trimmedEmail = (email || "").trim().toLowerCase();

    if (!trimmedEmail || !password) {
      return {
        success: false,
        error: "Email and password are required."
      };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password
      });

      if (error) {
        return { success: false, error: error.message };
      }

      if (!data?.user) {
        return {
          success: false,
          error: "Authentication failed. Please try again."
        };
      }

      const sessionUser = await mapSessionUser(data.user);

      activateCartForUser(sessionUser.id);
      setUser(sessionUser);
      setItem(STORAGE_KEYS.AUTH_USER, sessionUser);

      return { success: true, user: sessionUser };
    } catch (error) {
      console.error("Login failed:", error);

      return {
        success: false,
        error: error.message || "Unable to load your account profile."
      };
    }
  };

  const signup = async ({
    fullName,
    email,
    password,
    role = "Customer",
    organization = null
  }) => {
    if (!supabase) {
      return { success: false, error: "Supabase is not configured." };
    }

    const trimmedName = (fullName || "").trim();
    const trimmedEmail = (email || "").trim().toLowerCase();
    const trimmedOrganization = organization?.trim() || null;

    const requestedRole =
      role === "Recycler" ? "Recycler" : "Customer";

    if (!trimmedName || !trimmedEmail || !password) {
      return {
        success: false,
        error: "Name, email and password are required."
      };
    }

    if (password.length < 4) {
      return {
        success: false,
        error: "Password must contain at least 4 characters."
      };
    }

    if (requestedRole === "Recycler" && !trimmedOrganization) {
      return {
        success: false,
        error: "Organization is required for Recycler access requests."
      };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: {
            full_name: trimmedName,

            // Never grant elevated privileges from signup metadata.
            role: "Customer",

            // This is only a request. An Admin must approve it.
            requested_role: requestedRole,
            organization: trimmedOrganization
          }
        }
      });

      if (error) {
        return { success: false, error: error.message };
      }

      if (!data?.user) {
        return {
          success: false,
          error: "Signup failed. Please try again."
        };
      }

      if (!data.session) {
        return {
          success: true,
          needsEmailConfirmation: true,
          requestedRole,
          message:
            requestedRole === "Recycler"
              ? "Verify your email. Your Recycler access request will require Admin approval."
              : "Check your email to verify your account."
        };
      }

      const sessionUser = await mapSessionUser(data.user);

      setUser(sessionUser);
      setItem(STORAGE_KEYS.AUTH_USER, sessionUser);

      return {
        success: true,
        user: sessionUser,
        requestedRole
      };
    } catch (error) {
      console.error("Signup failed:", error);

      return {
        success: false,
        error: error.message || "Unable to create your account."
      };
    }
  };

  const logout = async () => {
    if (supabase) {
      const { error } = await supabase.auth.signOut();

      if (error) {
        console.error("Sign out failed:", error);
      }
    }

    setUser(null);
    removeItem(STORAGE_KEYS.AUTH_USER);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        login,
        signup,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}