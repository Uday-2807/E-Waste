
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
  ShoppingCart,
  Users,
  Settings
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

  const isAdmin = user?.role === "Admin";

  useEffect(() => {
    function updateCount() {
      const summary = getCartSummary();
      setCartCount(summary.count);
    }

    if (!isAdmin) updateCount();

    window.addEventListener("storage", updateCount);
    window.addEventListener("ecoloop-cart-updated", updateCount);

    return () => {
      window.removeEventListener("storage", updateCount);
      window.removeEventListener("ecoloop-cart-updated", updateCount);
    };
  }, [isAdmin]);

  useEffect(() => {
    if (!dropdownOpen) return;

    function handlePointerDown(e) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }

    function handleKeyDown(e) {
      if (e.key === "Escape") setDropdownOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [dropdownOpen]);

  const closeMenus = () => {
    setDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    closeMenus();
    navigate("/");
  };

  let dashboardRoute = "/dashboard";

  if (user?.role === "Recycler") {
    dashboardRoute = "/recycler-dashboard";
  }

  if (isAdmin) {
    dashboardRoute = "/admin-dashboard";
  }

  const linkClass = ({ isActive }) =>
    `nav-link ${isActive ? "active" : ""}`;

  const mobileLinkClass = ({ isActive }) =>
    `mobile-nav-link ${isActive ? "active" : ""}`;

  return (
    <header className={`navbar ${isAdmin ? "navbar-admin" : ""}`}>
      <div className="container">
        <div className="navbar-inner">

          <Link to={isAdmin ? "/admin-dashboard" : "/"} className="nav-brand" onClick={closeMenus}>
            <div className="brand-icon">
              <Recycle size={22} strokeWidth={2.5} />
            </div>
            <span>EcoLoop</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="nav-links" aria-label="Main Navigation">
            {isAdmin ? (
              <>
                <NavLink to="/admin-dashboard" end className={linkClass}>
                  <LayoutDashboard size={16} />
                  Overview
                </NavLink>

                <NavLink to="/admin-dashboard#users" className={linkClass}>
                  <Users size={16} />
                  Management
                </NavLink>

                <NavLink to="/admin-dashboard#settings" className={linkClass}>
                  <Settings size={16} />
                  Settings
                </NavLink>
              </>
            ) : (
              <>
                <NavLink to="/" className={linkClass}>Home</NavLink>

                <NavLink to="/scan" className={linkClass}>
                  <ScanLine size={16} /> AI Scan
                </NavLink>

                <NavLink to="/pickup" className={linkClass}>
                  <Truck size={16} /> Schedule Pickup
                </NavLink>

                <NavLink to="/data-wipe" className={linkClass}>
                  <ShieldCheck size={16} /> Data Safety
                </NavLink>

                <NavLink to="/marketplace" className={linkClass}>
                  <ShoppingBag size={16} /> Marketplace
                </NavLink>

                <NavLink to="/certificates" className={linkClass}>
                  <FileCheck2 size={16} /> Certificates
                </NavLink>
              </>
            )}
          </nav>

          {/* User Actions */}
          <div className="nav-actions">

            {!isAdmin && (
              <Link
                to="/cart"
                className="cart-btn-link"
                title="Shopping Cart"
                aria-label="Cart"
              >
                <ShoppingCart size={19} />
                {cartCount > 0 && (
                  <span className="cart-badge">{cartCount}</span>
                )}
              </Link>
            )}

            {isAuthenticated ? (
              <div className="user-menu-wrapper" ref={userMenuRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="user-profile-btn"
                  aria-expanded={dropdownOpen}
                >
                  <div className="user-avatar-mini">
                    {user?.name?.charAt(0)?.toUpperCase() || "U"}
                  </div>

                  <span>{user?.name?.split(" ")[0] || "User"}</span>
                  <span className="role-pill-mini">{user?.role}</span>
                  <ChevronDown size={14} />
                </button>

                {dropdownOpen && (
                  <div className="user-dropdown">
                    <div className="user-dropdown-header">
                      <div className="user-dropdown-name">{user?.name}</div>
                      <div className="user-dropdown-email">{user?.email}</div>
                    </div>

                    <Link
                      to={dashboardRoute}
                      className="dropdown-link"
                      onClick={closeMenus}
                    >
                      <LayoutDashboard size={16} />
                      <span>{user?.role} Dashboard</span>
                    </Link>

                    {!isAdmin && (
                      <>
                        <Link to="/my-pickups" className="dropdown-link" onClick={closeMenus}>
                          <Truck size={16} />
                          <span>My Pickups</span>
                        </Link>

                        <Link to="/orders" className="dropdown-link" onClick={closeMenus}>
                          <ShoppingBag size={16} />
                          <span>My Orders</span>
                        </Link>
                      </>
                    )}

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

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="mobile-nav-drawer">

          {isAdmin ? (
            <>
              <NavLink to="/admin-dashboard" onClick={closeMenus} className={mobileLinkClass}>
                <LayoutDashboard size={18} /> Admin Overview
              </NavLink>

              <NavLink to="/admin-dashboard#users" onClick={closeMenus} className={mobileLinkClass}>
                <Users size={18} /> Management
              </NavLink>

              <NavLink to="/admin-dashboard#settings" onClick={closeMenus} className={mobileLinkClass}>
                <Settings size={18} /> Settings
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/" onClick={closeMenus} className={mobileLinkClass}>Home</NavLink>

              <NavLink to="/scan" onClick={closeMenus} className={mobileLinkClass}>
                <ScanLine size={18} /> AI Smart Scan
              </NavLink>

              <NavLink to="/pickup" onClick={closeMenus} className={mobileLinkClass}>
                <Truck size={18} /> Schedule Pickup
              </NavLink>

              <NavLink to="/my-pickups" onClick={closeMenus} className={mobileLinkClass}>
                <Truck size={18} /> My Pickups
              </NavLink>

              <NavLink to="/data-wipe" onClick={closeMenus} className={mobileLinkClass}>
                <ShieldCheck size={18} /> Data Sanitization Guide
              </NavLink>

              <NavLink to="/marketplace" onClick={closeMenus} className={mobileLinkClass}>
                <ShoppingBag size={18} /> Salvaged Marketplace
              </NavLink>

              <NavLink to="/certificates" onClick={closeMenus} className={mobileLinkClass}>
                <FileCheck2 size={18} /> Disposal Certificates
              </NavLink>
            </>
          )}

          {isAuthenticated && (
            <NavLink to={dashboardRoute} onClick={closeMenus} className={mobileLinkClass}>
              <LayoutDashboard size={18} />
              {user?.role} Dashboard
            </NavLink>
          )}
        </div>
      )}
    </header>
  );
}
