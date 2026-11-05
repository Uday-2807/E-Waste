import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Lock,
  Recycle,
  ArrowRight,
  ShieldCheck
} from "lucide-react";
import PageContainer from "../components/PageContainer";
import { useAuth } from "../hooks/useAuth";
import { isValidEmail } from "../utils/validation";
import "../styles/auth.css";

export default function Signup() {
  const navigate = useNavigate();
  const { signup } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || fullName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password || password.length < 4) {
      setError("Please enter a password with at least 4 characters.");
      return;
    }

    // Always creates Customer role (admins are never created from public form)
    signup({ fullName, email });
    navigate("/dashboard", { replace: true });
  };

  return (
    <PageContainer>
      <div className="auth-wrapper">
        <div className="auth-header">
          <div style={{ display: "inline-flex", padding: "0.5rem", borderRadius: "50%", backgroundColor: "var(--color-primary-light)", color: "var(--color-primary)", marginBottom: "0.5rem" }}>
            <Recycle size={28} />
          </div>
          <span className="badge-demo">Citizen Registration</span>
          <h1 className="auth-title">Create EcoLoop Account</h1>
          <p className="auth-subtitle">Join the circular electronic recycling community.</p>
        </div>

        {error && (
          <div style={{ backgroundColor: "#FEE2E2", color: "#991B1B", padding: "0.75rem", borderRadius: "var(--radius-md)", fontSize: "0.85rem", marginBottom: "1rem" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div>
            <label className="form-label" htmlFor="signup-name">Full Name</label>
            <div style={{ position: "relative", marginTop: "0.35rem" }}>
              <input
                id="signup-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className="form-input"
                style={{ width: "100%", paddingLeft: "2.4rem" }}
              />
              <User size={16} style={{ position: "absolute", left: "0.85rem", top: "50%", transform: "translateY(-50%)", color: "var(--color-text-muted)" }} />
            </div>
          </div>

          <div>
            <label className="form-label" htmlFor="signup-email">Email Address</label>
            <div style={{ position: "relative", marginTop: "0.35rem" }}>
              <input
                id="signup-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. aarav@college.edu"
                className="form-input"
                style={{ width: "100%", paddingLeft: "2.4rem" }}
              />
              <Mail size={16} style={{ position: "absolute", left: "0.85rem", top: "50%", transform: "translateY(-50%)", color: "var(--color-text-muted)" }} />
            </div>
          </div>

          <div>
            <label className="form-label" htmlFor="signup-password">Demo Password</label>
            <div style={{ position: "relative", marginTop: "0.35rem" }}>
              <input
                id="signup-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Choose a demo password"
                className="form-input"
                style={{ width: "100%", paddingLeft: "2.4rem" }}
              />
              <Lock size={16} style={{ position: "absolute", left: "0.85rem", top: "50%", transform: "translateY(-50%)", color: "var(--color-text-muted)" }} />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: "100%", marginTop: "0.5rem" }}>
            <span>Register Customer Profile</span>
            <ArrowRight size={18} />
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: "1.25rem", fontSize: "0.9rem", color: "var(--color-text-secondary)" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ fontWeight: 700, color: "var(--color-primary)" }}>
            Sign In
          </Link>
        </div>

        <div style={{ marginTop: "1.5rem", padding: "1rem", backgroundColor: "#F8FAF8", borderRadius: "var(--radius-md)", fontSize: "0.775rem", color: "var(--color-text-muted)", lineHeight: 1.5 }}>
          <strong>Academic Security Policy:</strong> Public registration registers citizen/student profiles. Recycler and Municipal Auditor credentials are provided through pre-configured demo evaluation accounts on the Login page.
        </div>
      </div>
    </PageContainer>
  );
}

