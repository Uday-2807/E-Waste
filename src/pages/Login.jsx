import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Lock,
  Mail,
  Recycle,
  ArrowRight,
  CheckCircle2
} from "lucide-react";

import PageContainer from "../components/PageContainer";
import { useAuth } from "../hooks/useAuth";
import { isValidEmail } from "../utils/validation";
import { notifyLogin } from "../services/notificationService.js";
import "../styles/auth.css";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fromLocation = location.state?.from?.pathname || null;

  const handleStandardLogin = async (e) => {
    e.preventDefault();
    setError(null);

    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!password || password.length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await login(email, password);

      if (res.success && res.user) {
        void notifyLogin();
        routeUser(res.user);
      } else {
        setError(res.error || "Invalid email or password.");
      }
    } catch (err) {
      setError(err.message || "Failed to sign in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const routeUser = (sessionUser) => {
    if (fromLocation) {
      navigate(fromLocation, { replace: true });
      return;
    }

    if (sessionUser.role === "Recycler") {
      navigate("/recycler-dashboard", { replace: true });
    } else if (sessionUser.role === "Admin") {
      navigate("/admin-dashboard", { replace: true });
    } else {
      navigate("/dashboard", { replace: true });
    }
  };

  return (
    <PageContainer>
      <div className="auth-wrapper">
        <div className="auth-header">
          <div
            style={{
              display: "inline-flex",
              padding: "0.5rem",
              borderRadius: "50%",
              backgroundColor: "var(--color-primary-light)",
              color: "var(--color-primary)",
              marginBottom: "0.5rem"
            }}
          >
            <Recycle size={28} />
          </div>

          <span
            className="badge-demo"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.3rem"
            }}
          >
            <CheckCircle2 size={13} /> Supabase Auth Enabled
          </span>

          <h1 className="auth-title">Welcome to EcoLoop</h1>

          <p className="auth-subtitle">
            Sign in to manage pickups, access certificates, and track orders.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            style={{
              backgroundColor: "#FEE2E2",
              color: "#991B1B",
              padding: "0.75rem",
              borderRadius: "var(--radius-md)",
              fontSize: "0.85rem",
              marginBottom: "1rem"
            }}
          >
            {error}
          </div>
        )}

        <form
          onSubmit={handleStandardLogin}
          className="auth-form"
          noValidate
        >
          <div>
            <label className="form-label" htmlFor="login-email">
              Email Address
            </label>

            <div style={{ position: "relative", marginTop: "0.35rem" }}>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. user@ecoloop.in or your email"
                className="form-input"
                autoComplete="email"
                required
                style={{
                  width: "100%",
                  paddingLeft: "2.4rem"
                }}
              />

              <Mail
                size={16}
                style={{
                  position: "absolute",
                  left: "0.85rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--color-text-muted)"
                }}
              />
            </div>
          </div>

          <div>
            <label className="form-label" htmlFor="login-password">
              Password
            </label>

            <div style={{ position: "relative", marginTop: "0.35rem" }}>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="form-input"
                autoComplete="current-password"
                required
                style={{
                  width: "100%",
                  paddingLeft: "2.4rem"
                }}
              />

              <Lock
                size={16}
                style={{
                  position: "absolute",
                  left: "0.85rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--color-text-muted)"
                }}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={submitting}
            style={{
              width: "100%",
              marginTop: "0.5rem"
            }}
          >
            <span>
              {submitting ? "Signing in..." : "Sign In to Portal"}
            </span>

            <ArrowRight size={18} />
          </button>
        </form>

        <div
          style={{
            textAlign: "center",
            marginTop: "1.25rem",
            fontSize: "0.9rem",
            color: "var(--color-text-secondary)"
          }}
        >
          Don't have an account yet?{" "}
          <Link
            to="/signup"
            style={{
              fontWeight: 700,
              color: "var(--color-primary)"
            }}
          >
            Sign Up
          </Link>
        </div>
      </div>
    </PageContainer>
  );
}