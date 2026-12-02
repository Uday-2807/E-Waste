import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Lock,
  Recycle,
  ArrowRight,
  ShieldCheck,
  Building2,
  CheckCircle2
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
  const [role, setRole] = useState("Customer");
  const [organization, setOrganization] = useState("");
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!fullName.trim() || fullName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password || password.length < 6) {
      setError("Password must be at least 6 characters for secure authentication.");
      return;
    }
    if (role === "Recycler" && !organization.trim()) {
      setError("Please specify your recycling facility or organization name.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await signup({ 
        fullName, 
        email, 
        password, 
        role, 
        organization: role === "Recycler" ? organization.trim() : null 
      });

      if (res.error) {
        setError(res.error);
        return;
      }

      if (res.needsEmailConfirmation) {
        setSuccessMessage(res.message || "Registration successful! Please check your email to confirm your account before logging in.");
        return;
      }

      // Recycler requests remain Customer accounts until an Admin approves them.
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Failed to register. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageContainer>
      <div className="auth-wrapper">
        <div className="auth-header">
          <div style={{ display: "inline-flex", padding: "0.5rem", borderRadius: "50%", backgroundColor: "var(--color-primary-light)", color: "var(--color-primary)", marginBottom: "0.5rem" }}>
            <Recycle size={28} />
          </div>
          <span className="badge-demo" style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
            <CheckCircle2 size={13} /> Supabase Auth Registration
          </span>
          <h1 className="auth-title">Create EcoLoop Account</h1>
          <p className="auth-subtitle">Join the circular electronic recycling community.</p>
        </div>

        {error && (
          <div style={{ backgroundColor: "#FEE2E2", color: "#991B1B", padding: "0.75rem", borderRadius: "var(--radius-md)", fontSize: "0.85rem", marginBottom: "1rem" }}>
            {error}
          </div>
        )}

        {successMessage && (
          <div style={{ backgroundColor: "#ECFDF5", color: "#065F46", border: "1px solid #A7F3D0", padding: "0.85rem", borderRadius: "var(--radius-md)", fontSize: "0.875rem", marginBottom: "1rem", lineHeight: 1.5 }}>
            <strong>Check your inbox:</strong> {successMessage}
            <div style={{ marginTop: "0.5rem" }}>
              <Link to="/login" style={{ fontWeight: 700, color: "var(--color-primary)", textDecoration: "underline" }}>
                Proceed to Sign In &rarr;
              </Link>
            </div>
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
                placeholder="e.g. aarav@example.com"
                className="form-input"
                style={{ width: "100%", paddingLeft: "2.4rem" }}
              />
              <Mail size={16} style={{ position: "absolute", left: "0.85rem", top: "50%", transform: "translateY(-50%)", color: "var(--color-text-muted)" }} />
            </div>
          </div>

          <div>
            <label className="form-label" htmlFor="signup-password">Password</label>
            <div style={{ position: "relative", marginTop: "0.35rem" }}>
              <input
                id="signup-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a secure password (min 6 chars)"
                className="form-input"
                style={{ width: "100%", paddingLeft: "2.4rem" }}
              />
              <Lock size={16} style={{ position: "absolute", left: "0.85rem", top: "50%", transform: "translateY(-50%)", color: "var(--color-text-muted)" }} />
            </div>
          </div>

          <div>
            <label className="form-label" htmlFor="signup-role">Select Account Type</label>
            <select
              id="signup-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="form-select"
              style={{ width: "100%", marginTop: "0.35rem" }}
            >
              <option value="Customer">Citizen / Individual Contributor</option>
              <option value="Recycler">Authorized E-Waste Recycler</option>
            </select>
            {role === "Recycler" && (
              <p style={{ marginTop: "0.5rem", fontSize: "0.82rem", color: "var(--color-text-muted)" }}>
                Recycler access stays pending until an Admin approves your facility request.
              </p>
            )}
          </div>

          {role === "Recycler" && (
            <div>
              <label className="form-label" htmlFor="signup-org">Facility / Organization Name</label>
              <div style={{ position: "relative", marginTop: "0.35rem" }}>
                <input
                  id="signup-org"
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="e.g. GreenTech E-Waste Processors Unit #04"
                  className="form-input"
                  style={{ width: "100%", paddingLeft: "2.4rem" }}
                />
                <Building2 size={16} style={{ position: "absolute", left: "0.85rem", top: "50%", transform: "translateY(-50%)", color: "var(--color-text-muted)" }} />
              </div>
            </div>
          )}

          <button 
            type="submit" 
            className="btn btn-primary btn-lg" 
            disabled={submitting}
            style={{ width: "100%", marginTop: "0.5rem" }}
          >
            <span>{submitting ? "Creating Account..." : "Create Account"}</span>
            <ArrowRight size={18} />
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: "1.25rem", fontSize: "0.9rem", color: "var(--color-text-secondary)" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ fontWeight: 700, color: "var(--color-primary)" }}>
            Sign In
          </Link>
        </div>
      </div>
    </PageContainer>
  );
}
