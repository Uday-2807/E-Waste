import React, { useEffect, Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AuthProvider } from "./hooks/useAuth";

// Components
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import CircuitGlow from "./components/CircuitGlow";
import LoadingSpinner from "./components/LoadingSpinner";

// Pages (Home eager for fast initial paint; secondary routes lazy-loaded)
import Home from "./pages/Home";
import ChatBot from "./components/ChatBot";
const AIScan = lazy(() => import("./pages/AIScan"));
const Pickup = lazy(() => import("./pages/Pickup"));
const MyPickups = lazy(() => import("./pages/MyPickups"));
const DataWipe = lazy(() => import("./pages/DataWipe"));
const Marketplace = lazy(() => import("./pages/Marketplace"));
const ComponentDetails = lazy(() => import("./pages/ComponentDetails"));
const Cart = lazy(() => import("./pages/Cart"));
const Orders = lazy(() => import("./pages/Orders"));
const Certificates = lazy(() => import("./pages/Certificates"));
const CertificateDetails = lazy(() => import("./pages/CertificateDetails"));
const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const RecyclerDashboard = lazy(() => import("./pages/RecyclerDashboard"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const NotFound = lazy(() => import("./pages/NotFound"));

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
            <Suspense fallback={<LoadingSpinner />}>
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
            </Suspense>
          </div>

          <Footer />
          <ChatBot />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

