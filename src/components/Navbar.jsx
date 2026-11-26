import React, { useState, useEffect, useRef } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Recycle,
  ScanLine,
  Truck,
  ShieldCheck,
  ShoppingBag,
  LayoutDashboard,
  User,
  LogOut,
  Menu,
  X,
  FileCheck2,
  ChevronDown,
  ShoppingCart
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { getCartSummary } from "../services/marketplaceService";
import "../styles/navbar.css";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const userMenuRef = useRef(null);
  const navigate = useNavigate();

  // Update cart count on mount and listen to same-tab & cross-tab cart updates
  useEffect(() => {
    function updateCount() {
      const summary = getCartSummary();
      setCartCount(summary.count);
    }
    updateCount();

    window.addEventListener("storage", updateCount);
    window.addEventListener("ecoloop-cart-updated", updateCount);
    return () => {
      window.removeEventListener("storage", updateCount);
      window.removeEventListener("ecoloop-cart-updated", updateCount);
    };
  }, []);

  // Close user menu dropdown when clicking outside or pressing Escape
  useEffect(() => {
    if (!dropdownOpen) return;

    function handlePointerDown(e) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [dropdownOpen]);

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    navigate("/");
  };

  // Determine user dashboard route
  let dashboardRoute = "/dashboard";
  if (user?.role === "Recycler") dashboardRoute = "/recycler-dashboard";
  if (user?.role === "Admin") dashboardRoute = "/admin-dashboard";

  return (
    <header className="navbar">
      <div className="container">
        <div className="navbar-inner">
          {/* Logo & Brand */}
          <Link to="/" className="nav-brand" onClick={() => setMobileMenuOpen(false)}>
            <div className="brand-icon">
              <Recycle size={22} strokeWidth={2.5} />
            </div>
            <span>EcoLoop</span>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="nav-links" aria-label="Main Navigation">
            <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              Home
            </NavLink>
            <NavLink to="/scan" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              <ScanLine size={16} />
              AI Scan
            </NavLink>
            <NavLink to="/pickup" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              <Truck size={16} />
              Schedule Pickup
            </NavLink>
            <NavLink to="/data-wipe" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              <ShieldCheck size={16} />
              Data Safety
            </NavLink>
            <NavLink to="/marketplace" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              <ShoppingBag size={16} />
              Marketplace
            </NavLink>
            <NavLink to="/certificates" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              <FileCheck2 size={16} />
              Certificates
            </NavLink>
          </nav>

          {/* Actions & User Menu */}
          <div className="nav-actions">
            {/* Cart Icon */}
            <Link to="/cart" className="cart-btn-link" title="Shopping Cart" aria-label="Cart">
              <ShoppingCart size={19} />
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </Link>

            {isAuthenticated ? (
              <div className="user-menu-wrapper" ref={userMenuRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="user-profile-btn"
                  aria-expanded={dropdownOpen}
                >
                  <div className="user-avatar-mini">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span>{user.name.split(" ")[0]}</span>
                  <span className="role-pill-mini">{user.role}</span>
                  <ChevronDown size={14} />
                </button>

                {dropdownOpen && (
                  <div className="user-dropdown">
                    <div className="user-dropdown-header">
                      <div className="user-dropdown-name">{user.name}</div>
                      <div className="user-dropdown-email">{user.email}</div>
                    </div>

                    <Link
                      to={dashboardRoute}
                      className="dropdown-link"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <LayoutDashboard size={16} />
                      <span>{user.role} Dashboard</span>
                    </Link>

                    <Link
                      to="/my-pickups"
                      className="dropdown-link"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <Truck size={16} />
                      <span>My Pickups</span>
                    </Link>

                    <Link
                      to="/orders"
                      className="dropdown-link"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <ShoppingBag size={16} />
                      <span>My Orders</span>
                    </Link>

                    <div className="dropdown-divider" />

                    <button onClick={handleLogout} className="dropdown-btn">
                      <LogOut size={16} />
                      <span>Log Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="btn btn-primary btn-sm">
                <User size={16} />
                <span>Sign In</span>
              </Link>
            )}

            {/* Mobile Menu Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="mobile-menu-toggle"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-nav-drawer">
          <NavLink
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) => `mobile-nav-link ${isActive ? "active" : ""}`}
          >
            Home
          </NavLink>
          <NavLink
            to="/scan"
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) => `mobile-nav-link ${isActive ? "active" : ""}`}
          >
            <ScanLine size={18} />
            AI Smart Scan
          </NavLink>
          <NavLink
            to="/pickup"
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) => `mobile-nav-link ${isActive ? "active" : ""}`}
          >
            <Truck size={18} />
            Schedule Pickup
          </NavLink>
          <NavLink
            to="/my-pickups"
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) => `mobile-nav-link ${isActive ? "active" : ""}`}
          >
            <Truck size={18} />
            My Pickups
          </NavLink>
          <NavLink
            to="/data-wipe"
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) => `mobile-nav-link ${isActive ? "active" : ""}`}
          >
            <ShieldCheck size={18} />
            Data Sanitization Guide
          </NavLink>
          <NavLink
            to="/marketplace"
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) => `mobile-nav-link ${isActive ? "active" : ""}`}
          >
            <ShoppingBag size={18} />
            Salvaged Marketplace
          </NavLink>
          <NavLink
            to="/certificates"
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) => `mobile-nav-link ${isActive ? "active" : ""}`}
          >
            <FileCheck2 size={18} />
            Disposal Certificates
          </NavLink>
          <NavLink
            to={dashboardRoute}
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) => `mobile-nav-link ${isActive ? "active" : ""}`}
          >
            <LayoutDashboard size={18} />
            {isAuthenticated ? `${user.role} Dashboard` : "My Dashboard"}
          </NavLink>
        </div>
      )}
    </header>
  );
}

