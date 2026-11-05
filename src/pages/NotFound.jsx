import React from "react";
import { Link } from "react-router-dom";
import { HelpCircle, Home, Truck, ScanLine } from "lucide-react";
import PageContainer from "../components/PageContainer";

export default function NotFound() {
  return (
    <PageContainer>
      <div style={{ textAlign: "center", padding: "4rem 1rem", maxWidth: "560px", margin: "0 auto" }}>
        <div style={{ width: 68, height: 68, borderRadius: "50%", backgroundColor: "var(--color-primary-light)", color: "var(--color-primary)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1.5rem" }}>
          <HelpCircle size={36} />
        </div>
        <h1 style={{ fontSize: "2.5rem", color: "var(--color-dark)", marginBottom: "0.5rem" }}>
          404 - Page Not Found
        </h1>
        <p style={{ color: "var(--color-text-secondary)", fontSize: "1rem", lineHeight: 1.6, marginBottom: "2rem" }}>
          The circular route you requested does not exist or has been repurposed.
          Check the URL or return to one of our core circular workflows.
        </p>

        <div style={{ display: "flex", justifyContent: "center", gap: "1rem", flexWrap: "wrap" }}>
          <Link to="/" className="btn btn-primary btn-lg">
            <Home size={18} />
            <span>Return to Home</span>
          </Link>
          <Link to="/pickup" className="btn btn-secondary btn-lg">
            <Truck size={18} />
            <span>Book a Pickup</span>
          </Link>
          <Link to="/scan" className="btn btn-outline btn-lg">
            <ScanLine size={18} />
            <span>AI Device Scanner</span>
          </Link>
        </div>
      </div>
    </PageContainer>
  );
}

