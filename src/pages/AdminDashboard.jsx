
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ShieldAlert,
  Users,
  Truck,
  FileCheck2,
  CheckCircle,
  XCircle,
  Building2,
  Check,
  Scale
} from "lucide-react";
import PageContainer from "../components/PageContainer";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../hooks/useAuth";
import { fetchPickupsAsync } from "../services/pickupService";
import { getAllCertificates } from "../services/certificateService";
import { getAllComponents } from "../services/marketplaceService";
import { getItem, setItem, removeItem, STORAGE_KEYS } from "../services/storageService";
import "../styles/dashboard.css";

const APPLICATIONS_STORAGE_KEY = "ecoloop_recycler_applications";

const SAMPLE_RECYCLER_APPLICATIONS = [
  {
    id: "APP-REC-501",
    facilityName: "UrbanGreen Recovery Solutions",
    state: "Karnataka (Peenya Industrial Area)",
    licenseNumber: "KSPCB/HAZ/2026/0411",
    capacity: "25 MT / month",
    status: "Under Review"
  },
  {
    id: "APP-REC-502",
    facilityName: "Vanguard Precious Metals & Hydromet",
    state: "Tamil Nadu (Sriperumbudur)",
    licenseNumber: "TNPCB/E-WASTE/2025/992",
    capacity: "40 MT / month",
    status: "Under Review"
  }
];

export default function AdminDashboard() {
  const { user } = useAuth();

  const [pickups, setPickups] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [components, setComponents] = useState([]);
  const [applications, setApplications] = useState(() =>
    getItem(APPLICATIONS_STORAGE_KEY, SAMPLE_RECYCLER_APPLICATIONS)
  );
  const [actionAlert, setActionAlert] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);

      const records = await fetchPickupsAsync();
      setPickups(records);
      setCertificates(getAllCertificates());
      setComponents(getAllComponents());
    } catch (error) {
      setActionAlert(error.message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApproveApp = (appId) => {
    setApplications((prev) => {
      const updated = prev.map((app) => (app.id === appId ? { ...app, status: "Approved" } : app));
      setItem(APPLICATIONS_STORAGE_KEY, updated);
      return updated;
    });
    setActionAlert(`Facility Application ${appId} approved for state e-waste intake.`);
  };

  const handleRejectApp = (appId) => {
    setApplications((prev) => {
      const updated = prev.map((app) => (app.id === appId ? { ...app, status: "Rejected" } : app));
      setItem(APPLICATIONS_STORAGE_KEY, updated);
      return updated;
    });
    setActionAlert(`Application ${appId} rejected.`);
    setTimeout(() => setActionAlert(null), 3500);
  };

  const handleResetAll = () => {
    resetPickups();
    removeItem(STORAGE_KEYS.CART);
    removeItem(STORAGE_KEYS.ORDERS);
    removeItem(STORAGE_KEYS.COMPONENTS);
    removeItem(STORAGE_KEYS.CERTIFICATES);
    removeItem(STORAGE_KEYS.DATA_WIPE);
    setItem(APPLICATIONS_STORAGE_KEY, SAMPLE_RECYCLER_APPLICATIONS);
    setApplications(SAMPLE_RECYCLER_APPLICATIONS);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("ecoloop-cart-updated"));
    }
    loadData();
    setActionAlert("All demonstration data has been re-seeded.");
    setTimeout(() => setActionAlert(null), 3500);
  };

  return (
    <PageContainer>
      {/* Header Card */}
      <div
        className="dashboard-header-card"
        style={{
          background: "linear-gradient(135deg, #1A202C 0%, #2D3748 100%)"
        }}
      >
        <div className="dashboard-user-info">
          <div
            className="dashboard-avatar"
            style={{ backgroundColor: "#4A5568" }}
          >
            <ShieldAlert size={30} />
          </div>

          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <h1 className="dashboard-name">
                {user?.name || "EcoLoop Admin"}
              </h1>
              <span className="badge-demo">
                Municipal & Compliance Auditor
              </span>
            </div>

            <p className="dashboard-sub">
              Central Pollution Control Board Compliance Overview &bull; Platform Auditor
            </p>
          </div>
        </div>

        <button onClick={handleResetAll} className="btn btn-outline btn-sm" style={{ borderColor: "rgba(255,255,255,0.4)", color: "#ffffff" }}>
          <RotateCcw size={15} />
          <span>Reset All Demo Data</span>
        </button>
      </div>

      {actionAlert && (
        <div
          className="card"
          role="status"
          style={{
            backgroundColor: "var(--color-primary-light)",
            borderColor: "#C8E6CE",
            marginBottom: "1.5rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "0.5rem",
            color: "var(--color-dark)",
            fontWeight: 600
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <CheckCircle size={18} style={{ color: "var(--color-primary)" }} />
            <span>{actionAlert}</span>
          </div>

          <button
            onClick={() => setActionAlert(null)}
            className="btn btn-outline btn-sm"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Admin Metrics Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "1.25rem",
          marginBottom: "2.5rem"
        }}
      >
        <StatCard
          icon={Users}
          value="1,420"
          label="Registered Citizen Accounts"
          note="Demo metric"
        />

        <StatCard
          icon={Truck}
          value={loading ? "..." : pickups.length.toString()}
          label="Registered Pickups"
          note="Records returned by Supabase"
        />

        <StatCard
          icon={FileCheck2}
          value={certificates.length.toString()}
          label="Issued Disposal Certs"
          note="Certificate records"
        />

        <StatCard
          icon={Scale}
          value={components.length.toString()}
          label="Salvaged Catalog Parts"
          note="Marketplace catalog"
        />
      </div>

      {/* Pending Recycler Facility Authorizations */}
      <div className="dashboard-card">
        <div className="dashboard-card-header">
          <h3 className="dashboard-card-title">
            <Building2 size={20} style={{ color: "var(--color-primary)" }} />
            <span>Pending Recycler Facility Authorizations</span>
          </h3>

          <span className="badge-demo">Auditor Oversight</span>
        </div>

        <div className="pickups-table-wrap">
          <table className="pickups-table">
            <thead>
              <tr>
                <th>App ID</th>
                <th>Facility Name</th>
                <th>Jurisdiction & License</th>
                <th>Processing Capacity</th>
                <th>Review Status</th>
                <th style={{ textAlign: "right" }}>Compliance Action</th>
              </tr>
            </thead>

            <tbody>
              {applications.map((app) => (
                <tr key={app.id}>
                  <td>
                    <span style={{ fontFamily: "monospace", fontWeight: 700 }}>
                      {app.id}
                    </span>
                  </td>

                  <td><strong>{app.facilityName}</strong></td>

                  <td>
                    {app.state}
                    <br />
                    <span
                      style={{
                        fontSize: "0.75rem",
                        color: "var(--color-text-muted)"
                      }}
                    >
                      {app.licenseNumber}
                    </span>
                  </td>

                  <td>{app.capacity}</td>

                  <td>
                    <span
                      className={`status-badge ${
                        app.status === "Approved"
                          ? "status-verified"
                          : app.status === "Rejected"
                          ? "status-cancelled"
                          : "status-scheduled"
                      }`}
                    >
                      {app.status}
                    </span>
                  </td>

                  <td style={{ textAlign: "right" }}>
                    {app.status === "Under Review" ? (
                      <div style={{ display: "inline-flex", gap: "0.4rem" }}>
                        <button
                          onClick={() => handleApproveApp(app.id)}
                          className="btn btn-primary btn-sm"
                        >
                          <Check size={14} />
                          <span>Approve</span>
                        </button>

                        <button
                          onClick={() => handleRejectApp(app.id)}
                          className="btn btn-danger btn-sm"
                        >
                          <XCircle size={14} />
                          <span>Reject</span>
                        </button>
                      </div>
                    ) : (
                      <span
                        style={{
                          fontSize: "0.8rem",
                          color: "var(--color-text-muted)"
                        }}
                      >
                        Action Logged
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Overview of Active Certificates */}
      <div className="dashboard-card">
        <div className="dashboard-card-header">
          <h3 className="dashboard-card-title">
            <FileCheck2 size={20} style={{ color: "var(--color-primary)" }} />
            <span>Official Green E-Waste Certificates Ledger</span>
          </h3>

          <Link to="/certificates" className="feature-link">
            View Public Certificate Portal &rarr;
          </Link>
        </div>

        <div className="pickups-table-wrap">
          <table className="pickups-table">
            <thead>
              <tr>
                <th>Cert ID</th>
                <th>Custody Ref</th>
                <th>Device</th>
                <th>Recycler</th>
                <th>Issue Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {certificates.map((c) => (
                <tr key={c.id}>
                  <td>
                    <Link
                      to={`/certificates/${c.id}`}
                      style={{ fontFamily: "monospace", fontWeight: 700 }}
                    >
                      {c.id}
                    </Link>
                  </td>

                  <td>{c.pickupId}</td>
                  <td><strong>{c.itemName}</strong></td>
                  <td>{c.recyclerName}</td>
                  <td>{c.issueDate}</td>
                  <td><StatusBadge status={c.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </PageContainer>
  );
}
