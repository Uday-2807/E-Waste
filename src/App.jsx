
import React, { useEffect, Suspense, lazy } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./hooks/useAuth";

// Components
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import CircuitGlow from "./components/CircuitGlow";
import LoadingSpinner from "./components/LoadingSpinner";
import ChatBot from "./components/ChatBot";

// Pages
import Home from "./pages/Home";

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

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function AppLayout() {
  const { user } = useAuth();
  const { pathname } = useLocation();

  const isAdmin = user?.role === "Admin";

  // Hide the public navbar and footer only on the Admin Dashboard.
  const isAdminDashboard =
    isAdmin && pathname.startsWith("/admin-dashboard");

  return (
    <>
      <ScrollToTop />

      <div className={`app-layout ${isAdminDashboard ? "admin-app-layout" : ""}`}>
        <CircuitGlow />

        {!isAdminDashboard && <Navbar />}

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

              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </div>

        {!isAdminDashboard && <Footer />}

        <ChatBot />
      </div>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppLayout />
      </AuthProvider>
    </BrowserRouter>
  );
}
