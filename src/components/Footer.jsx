import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { Recycle, AlertCircle, Heart } from "lucide-react";
import ButterflyCanvas from "./ButterflyCanvas";
import "../styles/footer.css";

export default function Footer() {
  const footerRef = useRef(null);

  return (
    <footer className="footer" ref={footerRef}>
      <ButterflyCanvas containerRef={footerRef} />
      <div className="container">
        <div className="footer-top">
          {/* Brand Col */}
          <div className="footer-brand">
            <div className="footer-logo">
              <div className="footer-logo-icon">
                <Recycle size={20} strokeWidth={2.5} />
              </div>
              <span>EcoLoop</span>
            </div>
            <p className="footer-tagline">
              Empowering communities with verified e-waste logistics, educational data wiping,
              and circular component reuse. Diverting toxic heavy metals away from landfills.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="footer-heading">Platform Services</h4>
            <ul className="footer-links">
              <li><Link to="/scan">AI Smart Classifier</Link></li>
              <li><Link to="/pickup">Schedule Doorstep Pickup</Link></li>
              <li><Link to="/my-pickups">Track My Pickups</Link></li>
              <li><Link to="/data-wipe">Data-Wipe Guidelines</Link></li>
              <li><Link to="/marketplace">Salvaged Components</Link></li>
              <li><Link to="/certificates">Disposal Certificates</Link></li>
            </ul>
          </div>

          {/* Dashboards & Roles */}
          <div>
            <h4 className="footer-heading">Portals & Demo</h4>
            <ul className="footer-links">
              <li><Link to="/dashboard">Citizen Dashboard</Link></li>
              <li><Link to="/recycler-dashboard">Recycler Intake Portal</Link></li>
              <li><Link to="/admin-dashboard">Municipal Auditor View</Link></li>
              <li><Link to="/orders">Order History</Link></li>
              <li><Link to="/login">Demo Accounts & Login</Link></li>
            </ul>
          </div>

          {/* Academic Disclaimer */}
          <div>
            <h4 className="footer-heading">Academic Project</h4>
            <div className="footer-disclaimer-card">
              <div className="footer-disclaimer-title">
                <AlertCircle size={15} />
                <span>Second-Year College Demo</span>
              </div>
              <p>
                Built for an engineering capstone evaluation. All pickup dispatches, certificates,
                and AI scanning models are simulated prototypes for educational presentation.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="footer-bottom">
          <div>
            &copy; {new Date().getFullYear()} EcoLoop Circular Technologies. Built with React & Vite.
          </div>
          <div>
            Designed with <Heart size={13} style={{ color: "#E53E3E", display: "inline" }} /> for sustainable engineering.
          </div>
        </div>
      </div>
    </footer>
  );
}

