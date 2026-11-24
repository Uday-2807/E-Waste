import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient.js";
import { getItem, setItem, removeItem, STORAGE_KEYS } from "../services/storageService.js";

export const DEMO_ACCOUNTS = [
  {
    role: "Customer",
    email: "user@ecoloop.in",
    name: "Aarav Sharma",
    description: "Standard citizen disposing home & office electronics",
    dashboardRoute: "/dashboard"
  },
  {
    role: "Recycler",
    email: "recycler@ecoloop.in",
    name: "GreenTech E-Waste Processors",
    organization: "KSPCB Authorized Unit #04",
    description: "Certified e-waste facility accepting hardware and listing salvaged components",
    dashboardRoute: "/recycler-dashboard"
  },
  {
    role: "Admin",
    email: "admin@ecoloop.in",
    name: "EcoLoop System Administrator",
    description: "College project faculty & municipal compliance auditor",
    dashboardRoute: "/admin-dashboard"
  }
];

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    return getItem(STORAGE_KEYS.AUTH_USER, null);
  });
  const [loading, setLoading] = useState(true);

  // Sync Supabase Auth state listener
  useEffect(() => {
    let mounted = true;

    async function checkCurrentSession() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user && mounted) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", session.user.id)
            .maybeSingle();

          const mappedUser = {
            id: session.user.id,
            email: session.user.email,
            name: profile?.full_name || session.user.user_metadata?.full_name || session.user.email?.split("@")[0] || "User",
            role: profile?.role || session.user.user_metadata?.role || "Customer",
            organization: profile?.organization || session.user.user_metadata?.organization || null,
            isDemoSession: false,
            loggedInAt: new Date().toISOString()
          };

          setUser(mappedUser);
          setItem(STORAGE_KEYS.AUTH_USER, mappedUser);
        }
      } catch (err) {
        console.warn("Supabase auth check error:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    checkCurrentSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .maybeSingle();

        const mappedUser = {
          id: session.user.id,
          email: session.user.email,
          name: profile?.full_name || session.user.user_metadata?.full_name || session.user.email?.split("@")[0] || "User",
          role: profile?.role || session.user.user_metadata?.role || "Customer",
          organization: profile?.organization || session.user.user_metadata?.organization || null,
          isDemoSession: false,
          loggedInAt: new Date().toISOString()
        };

        setUser(mappedUser);
        setItem(STORAGE_KEYS.AUTH_USER, mappedUser);
      } else if (event === "SIGNED_OUT") {
        setUser(null);
        removeItem(STORAGE_KEYS.AUTH_USER);
      }
    });

    return () => {
      mounted = false;
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  /**
   * Real Supabase Sign In (with fallback to demo evaluation)
   */
  const login = async (email, password, requestedRole = null) => {
    const trimmedEmail = (email || "").trim().toLowerCase();

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password: password
      });

      if (!error && data?.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", data.user.id)
          .maybeSingle();

        const sessionUser = {
          id: data.user.id,
          name: profile?.full_name || data.user.user_metadata?.full_name || trimmedEmail.split("@")[0],
          email: data.user.email,
          role: profile?.role || data.user.user_metadata?.role || requestedRole || "Customer",
          organization: profile?.organization || null,
          isDemoSession: false,
          loggedInAt: new Date().toISOString()
        };

        setUser(sessionUser);
        setItem(STORAGE_KEYS.AUTH_USER, sessionUser);
        return { success: true, user: sessionUser };
      }
    } catch (err) {
      console.warn("Supabase signIn error, falling back to demo login check:", err);
    }

    const matchedPreset = DEMO_ACCOUNTS.find(
      (acc) => acc.email.toLowerCase() === trimmedEmail
    );

    let sessionUser;
    if (matchedPreset) {
      sessionUser = {
        name: matchedPreset.name,
        email: matchedPreset.email,
        role: requestedRole || matchedPreset.role,
        organization: matchedPreset.organization || null,
        isDemoSession: true,
        loggedInAt: new Date().toISOString()
      };
    } else {
      sessionUser = {
        name: trimmedEmail.split("@")[0] || "Demo User",
        email: trimmedEmail,
        role: requestedRole || "Customer",
        organization: null,
        isDemoSession: true,
        loggedInAt: new Date().toISOString()
      };
    }

    setUser(sessionUser);
    setItem(STORAGE_KEYS.AUTH_USER, sessionUser);
    return { success: true, user: sessionUser };
  };

  const quickLoginAs = (role) => {
    const preset = DEMO_ACCOUNTS.find((a) => a.role.toLowerCase() === role.toLowerCase()) || DEMO_ACCOUNTS[0];
    const sessionUser = {
      name: preset.name,
      email: preset.email,
      role: preset.role,
      organization: preset.organization || null,
      isDemoSession: true,
      loggedInAt: new Date().toISOString()
    };
    setUser(sessionUser);
    setItem(STORAGE_KEYS.AUTH_USER, sessionUser);
    return sessionUser;
  };

  /**
   * Real Supabase Sign Up with profile role & metadata
   */
  const signup = async ({ fullName, email, password, role = "Customer" }) => {
    const trimmedEmail = (email || "").trim().toLowerCase();

    try {
      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password: password,
        options: {
          data: {
            full_name: fullName.trim(),
            role: role
          }
        }
      });

      if (error) {
        return { success: false, error: error.message };
      }

      // If email confirmation is enabled, Supabase does not return a session immediately
      const needsEmailConfirmation = !data.session && data.user && (!data.user.identities || data.user.identities.length > 0);

      if (data?.user) {
        try {
          await supabase.from("profiles").upsert({
            id: data.user.id,
            email: trimmedEmail,
            full_name: fullName.trim(),
            role: role,
            organization: organization || null
          });
        } catch (profileErr) {
          console.warn("Profile upsert notice:", profileErr);
        }

        if (needsEmailConfirmation) {
          return { 
            success: true, 
            needsEmailConfirmation: true,
            message: "Registration successful! Please check your email to verify your account before signing in."
          };
        }

        const sessionUser = {
          id: data.user.id,
          name: fullName.trim(),
          email: trimmedEmail,
          role: role,
          organization: organization || null,
          isDemoSession: false,
          loggedInAt: new Date().toISOString()
        };

        setUser(sessionUser);
        setItem(STORAGE_KEYS.AUTH_USER, sessionUser);
        return { success: true, user: sessionUser };
      }
    } catch (err) {
      console.warn("Supabase signup exception:", err);
    }

    const fallbackUser = {
      name: fullName.trim(),
      email: trimmedEmail,
      role: role,
      organization: null,
      isDemoSession: true,
      loggedInAt: new Date().toISOString()
    };
    setUser(fallbackUser);
    setItem(STORAGE_KEYS.AUTH_USER, fallbackUser);
    return { success: true, user: fallbackUser };
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.warn("Sign out exception:", e);
    }
    setUser(null);
    removeItem(STORAGE_KEYS.AUTH_USER);
  };

  const contextValue = {
    user,
    isAuthenticated: !!user,
    loading,
    login,
    quickLoginAs,
    signup,
    logout,
    demoAccounts: DEMO_ACCOUNTS
  };

  return React.createElement(AuthContext.Provider, { value: contextValue }, children);
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
