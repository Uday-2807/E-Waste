import React, { createContext, useContext, useState, useEffect } from "react";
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
    // Read session from storage on load
    return getItem(STORAGE_KEYS.AUTH_USER, null);
  });

  useEffect(() => {
    if (user) {
      setItem(STORAGE_KEYS.AUTH_USER, user);
    } else {
      removeItem(STORAGE_KEYS.AUTH_USER);
    }
  }, [user]);

  /**
   * Demo Login
   * Note: Password is for demo validation only and is NEVER persisted
   */
  const login = (email, password, requestedRole = null) => {
    const trimmedEmail = (email || "").trim().toLowerCase();

    // Check if matching preset demo account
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
      // Allow any demo user to log in as Customer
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
    return sessionUser;
  };

  /**
   * Quick-login shortcut for demo presentations
   */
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
    return sessionUser;
  };

  /**
   * Demo Sign Up (Always creates Customer role)
   */
  const signup = ({ fullName, email }) => {
    const sessionUser = {
      name: fullName.trim(),
      email: email.trim().toLowerCase(),
      role: "Customer",
      organization: null,
      isDemoSession: true,
      loggedInAt: new Date().toISOString()
    };
    setUser(sessionUser);
    return sessionUser;
  };

  const logout = () => {
    setUser(null);
    removeItem(STORAGE_KEYS.AUTH_USER);
  };

  const contextValue = {
    user,
    isAuthenticated: !!user,
    login,
    quickLoginAs,
    signup,
    logout,
    demoAccounts: DEMO_ACCOUNTS
  };

  // Pure React.createElement to keep useAuth.js valid JavaScript without JSX
  return React.createElement(AuthContext.Provider, { value: contextValue }, children);
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

