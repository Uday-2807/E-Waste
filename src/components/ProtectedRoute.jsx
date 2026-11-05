import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

/**
 * Demo Route Guard
 * Note: In this frontend college prototype, client-side route checks guide the user
 * through role-based flows (Customer, Recycler, Admin). Production systems must enforce
 * session authentication with secure HTTP-only JWTs/cookies and server-side RBAC.
 */
export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    // If logged in with a different role, route to appropriate dashboard
    let target = "/dashboard";
    if (user.role === "Recycler") target = "/recycler-dashboard";
    if (user.role === "Admin") target = "/admin-dashboard";

    return <Navigate to={target} replace />;
  }

  return children;
}

