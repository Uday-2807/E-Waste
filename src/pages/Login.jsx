import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Lock,
  Mail,
  Recycle,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  UserCheck
} from "lucide-react";
import PageContainer from "../components/PageContainer";
import { useAuth, DEMO_ACCOUNTS } from "../hooks/useAuth";
import { isValidEmail } from "../utils/validation";
import "../styles/auth.css";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, quickLoginAs } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState("Customer");
  const [error, setError] = useState(null);

  const fromLocation = location.state?.from?.pathname || null;

  const handleStandardLogin = (e) => {
    e.preventDefault();
    setError(null);

    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password || password.length < 4) {
      setError("Password must be at least 4 characters for demo verification.");
      return;
    }

    const sessionUser = login(email, password, selectedRole);
    routeUser(sessionUser);
  };

  const handleQuickLogin = (role) => {
    const sessionUser = quickLoginAs(role);
    routeUser(sessionUser);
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
          <div style={{ display: "inline-flex", padding: "0.5rem", borderRadius: "50%", backgroundColor: "var(--color-primary-light)", color: "var(--color-primary)", marginBottom: "0.5rem" }}>
            <Recycle size={28} />
          </div>
          <span className="badge-demo">Frontend Prototype Session</span>
          <h1 className="auth-title">Welcome to EcoLoop</h1>
          <p className="auth-subtitle">Sign in to manage pickups, access certificates, and track orders.</p>
        </div>

        {error && (
          <div style={{ backgroundColor: "#FEE2E2", color: "#991B1B", padding: "0.75rem", borderRadius: "var(--radius-md)", fontSize: "0.85rem", marginBottom: "1rem" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleStandardLogin} className="auth-form" noValidate>
          <div>
            <label className="form-label" htmlFor="login-email">Email Address</label>
            <div style={{ position: "relative", marginTop: "0.35rem" }}>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. user@ecoloop.in"
                className="form-input"
                style={{ width: "100%", paddingLeft: "2.4rem" }}
              />
              <Mail size={16} style={{ position: "absolute", left: "0.85rem", top: "50%", transform: "translateY(-50%)", color: "var(--color-text-muted)" }} />
            </div>
          </div>

          <div>
            <label className="form-label" htmlFor="login-password">Demo Password</label>
            <div style={{ position: "relative", marginTop: "0.35rem" }}>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Any demo password (e.g. demo123)"
                className="form-input"
                style={{ width: "100%", paddingLeft: "2.4rem" }}
              />
              <Lock size={16} style={{ position: "absolute", left: "0.85rem", top: "50%", transform: "translateY(-50%)", color: "var(--color-text-muted)" }} />
            </div>
          </div>

          <div>
            <label className="form-label" htmlFor="login-role">Select Demo Role</label>
            <select
              id="login-role"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="form-select"
              style={{ width: "100%", marginTop: "0.35rem" }}
            >
              <option value="Customer">Citizen / Student Customer</option>
              <option value="Recycler">Authorized E-Waste Recycler</option>
              <option value="Admin">Platform & Compliance Administrator</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: "100%", marginTop: "0.5rem" }}>
            <span>Sign In to Demo Portal</span>
            <ArrowRight size={18} />
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: "1.25rem", fontSize: "0.9rem", color: "var(--color-text-secondary)" }}>
          Need a student customer profile?{" "}
          <Link to="/signup" style={{ fontWeight: 700, color: "var(--color-primary)" }}>
            Create Account
          </Link>
        </div>

        {/* 1-Click Demo Account Quick Access */}
        <div className="demo-credentials-box">
          <div className="demo-credentials-title">
            <span>Quick 1-Click Demo Evaluation</span>
            <Sparkles size={14} />
          </div>

          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.role}
              type="button"
              onClick={() => handleQuickLogin(acc.role)}
              className="demo-role-btn"
            >
              <div style={{ textAlign: "left" }}>
                <div><strong>Log in as {acc.role}</strong> ({acc.name.split(" ")[0]})</div>
                <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>{acc.email}</div>
              </div>
              <span className="badge-demo">{acc.role}</span>
            </button>
          ))}

          <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", marginTop: "0.75rem", lineHeight: 1.4 }}>
            * Demonstrates client-side role authorization without exposing or saving passwords.
          </div>
        </div>
      </div>
    </PageContainer>
  );
}

