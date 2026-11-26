import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AuthProvider } from "./hooks/useAuth";

// Components
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import CircuitGlow from "./components/CircuitGlow";

// Pages
import Home from "./pages/Home";
import AIScan from "./pages/AIScan";
import Pickup from "./pages/Pickup";
import MyPickups from "./pages/MyPickups";
import DataWipe from "./pages/DataWipe";
import Marketplace from "./pages/Marketplace";
import ComponentDetails from "./pages/ComponentDetails";
import Cart from "./pages/Cart";
import Orders from "./pages/Orders";
import Certificates from "./pages/Certificates";
import CertificateDetails from "./pages/CertificateDetails";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import RecyclerDashboard from "./pages/RecyclerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import NotFound from "./pages/NotFound";

import { Sparkles } from "lucide-react";
import "./App.css";

// Helper component to scroll window to top on route navigation
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ScrollToTop />
        <div className="app-layout">
          <CircuitGlow />
          {/* Top Demo Bar */}
          

          <Navbar />

          <div className="main-content">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/scan" element={<AIScan />} />
              <Route path="/pickup" element={<Pickup />} />
              <Route path="/my-pickups" element={<MyPickups />} />
              <Route path="/data-wipe" element={<DataWipe />} />
              <Route path="/marketplace" element={<Marketplace />} />
              <Route path="/marketplace/:id" element={<ComponentDetails />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/certificates" element={<Certificates />} />
              <Route path="/certificates/:id" element={<CertificateDetails />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />

              {/* Protected Role-Based Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute allowedRoles={["Customer", "Recycler", "Admin"]}>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/recycler-dashboard"
                element={
                  <ProtectedRoute allowedRoles={["Recycler", "Admin"]}>
                    <RecyclerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin-dashboard"
                element={
                  <ProtectedRoute allowedRoles={["Admin"]}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              {/* 404 Route */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>

          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

