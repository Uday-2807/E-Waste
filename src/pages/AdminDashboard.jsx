
import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldAlert,
  Users,
  Truck,
  FileCheck2,
  XCircle,
  Building2,
  Check,
  Scale,
  Bell,
  RefreshCw
} from "lucide-react";

import PageContainer from "../components/PageContainer";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../hooks/useAuth";
import { supabase } from "../lib/supabaseClient.js";

import {
  fetchAdminLoginPreference,
  fetchRecyclerApplications,
  reviewRecyclerApplication,
  saveAdminLoginPreference
} from "../services/recyclerApplicationService";

import { notifyRecyclerReview } from "../services/notificationService.js";
import "../styles/dashboard.css";

const EMPTY_COUNTS = {
  citizens: null,
  pickups: null,
  certificates: null,
  components: null
};

const ADMIN_STYLES = `
.admin-table-scroll {
  width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  border-radius: 12px;
  scrollbar-width: thin;
  -webkit-overflow-scrolling: touch;
}

.admin-data-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  min-width: 820px;
  table-layout: auto;
}

.admin-data-table thead th {
  padding: 17px 16px;
  background: #f7fbf8;
  color: #244b37;
  font-size: 13px;
  font-weight: 800;
  text-align: left;
  white-space: nowrap;
  border-bottom: 1px solid #dcebe0;
}

.admin-data-table tbody td {
  padding: 17px 16px;
  color: #40594a;
  font-size: 13px;
  line-height: 1.6;
  vertical-align: middle;
  border-bottom: 1px solid #edf3ee;
}

.admin-data-table tbody tr:last-child td {
  border-bottom: none;
}

.admin-data-table tbody tr:hover {
  background: #f8fcf9;
}

.admin-data-table .applicant-cell {
  min-width: 240px;
}

.admin-data-table .applicant-name {
  display: block;
  color: #173d2b;
  font-weight: 800;
  font-size: 14px;
  margin-bottom: 3px;
}

.admin-data-table .applicant-email {
  display: block;
  color: #64756a;
  overflow-wrap: anywhere;
}

.admin-data-table .facility-cell {
  min-width: 155px;
}

.admin-data-table .date-cell {
  min-width: 130px;
  white-space: nowrap;
}

.admin-data-table .status-cell {
  min-width: 115px;
  white-space: nowrap;
}

.admin-data-table .action-cell {
  min-width: 190px;
  text-align: right;
  white-space: nowrap;
}

.admin-data-table .action-cell > div {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.admin-data-table .btn {
  min-height: 36px;
  white-space: nowrap;
}

.certificates-table {
  min-width: 930px;
}

.certificates-table td {
  white-space: nowrap;
}

.certificates-table .cert-id {
  min-width: 155px;
  font-family: monospace;
  font-weight: 700;
}

.certificates-table .custody-cell {
  min-width: 180px;
}

.certificates-table .device-cell {
  min-width: 200px;
}

.certificates-table .recycler-cell {
  min-width: 145px;
}

.certificates-table .issue-date-cell {
  min-width: 125px;
}

.certificates-table .certificate-status {
  min-width: 155px;
}

.admin-empty-state {
  padding: 28px !important;
  text-align: center;
  color: #718078 !important;
}

.admin-error-list {
  margin: 10px 0;
  padding-left: 22px;
  color: #9b3030;
}

.admin-refresh-button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

@media (max-width: 768px) {
  .admin-data-table thead th,
  .admin-data-table tbody td {
    padding: 13px 11px;
  }
}
`;

export default function AdminDashboard() {
  const { user } = useAuth();

  const [applications, setApplications] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [counts, setCounts] = useState(EMPTY_COUNTS);

  const [adminNotifications, setAdminNotifications] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [actionAlert, setActionAlert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [dataErrors, setDataErrors] = useState([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setDataErrors([]);

    const results = await Promise.allSettled([
      fetchRecyclerApplications(),
      supabase.from("certificates").select("*").order("created_at", {
        ascending: false
      }),
      supabase.rpc("get_admin_dashboard_counts")
    ]);

    const errors = [];

    if (results[0].status === "fulfilled") {
      setApplications(
        Array.isArray(results[0].value) ? results[0].value : []
      );
    } else {
      setApplications([]);
      errors.push(
        `Recycler applications: ${results[0].reason?.message || "Could not load"}`
      );
    }

    if (results[1].status === "fulfilled" && !results[1].value.error) {
      const rows = results[1].value.data || [];

      setCertificates(rows.map((row) => ({
        id: row.id,
        pickupId: row.pickup_id,
        itemName: row.item_name,
        recyclerName: row.recycler_name,
        issueDate: row.issue_date,
        status: row.status
      })));
    } else {
      setCertificates([]);
      const error =
        results[1].status === "rejected"
          ? results[1].reason
          : results[1].value.error;

      errors.push(`Certificates: ${error?.message || "Could not load"}`);
    }

    if (results[2].status === "fulfilled" && !results[2].value.error) {
      const result = results[2].value.data || {};

      setCounts({
        citizens: Number(result.citizens ?? 0),
        pickups: Number(result.pickups ?? 0),
        certificates: Number(result.certificates ?? 0),
        components: Number(result.components ?? 0)
      });
    } else {
      setCounts(EMPTY_COUNTS);

      const error =
        results[2].status === "rejected"
          ? results[2].reason
          : results[2].value.error;

      errors.push(`Dashboard counts: ${error?.message || "Could not load"}`);
    }

    setDataErrors(errors);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (!user?.id) return;

    let active = true;

    fetchAdminLoginPreference(user.id)
      .then((enabled) => {
        if (active) setAdminNotifications(Boolean(enabled));
      })
      .catch((error) => {
        if (active) {
          setActionAlert(error.message || "Could not load notification settings.");
        }
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

  const handleNotificationPreference = async (enabled) => {
    if (!user?.id || notificationLoading) return;

    const previous = adminNotifications;

    setAdminNotifications(enabled);
    setNotificationLoading(true);

    try {
      await saveAdminLoginPreference(user.id, enabled);
      setActionAlert(
        enabled ? "Admin login notifications enabled." : "Admin login notifications disabled."
      );
    } catch (error) {
      setAdminNotifications(previous);
      setActionAlert(error.message || "Could not save notification settings.");
    } finally {
      setNotificationLoading(false);
    }
  };

  const handleReview = async (application, approved) => {
    if (!application?.user_id || busyId) return;

    const name = application.profile?.full_name || "this Recycler";

    if (!window.confirm(
      `Are you sure you want to ${approved ? "approve" : "reject"} ${name}'s application?`
    )) return;

    setBusyId(application.user_id);
    setActionAlert(null);

    try {
      const result = await reviewRecyclerApplication(
        application.user_id,
        approved
      );

      await loadData();

      setActionAlert(
        result.notificationError
          ? `Decision saved, but email failed: ${result.notificationError}`
          : `Application ${approved ? "approved" : "rejected"}. Applicant notification sent.`
      );
    } catch (error) {
      setActionAlert(error.message || "Could not review this application.");
    } finally {
      setBusyId(null);
    }
  };

  const handleResendEmail = async (application) => {
    if (!application?.user_id || busyId) return;

    setBusyId(application.user_id);
    setActionAlert(null);

    try {
      await notifyRecyclerReview(application.user_id);
      setActionAlert("Application email sent again.");
    } catch (error) {
      setActionAlert(error.message || "Email could not be sent.");
    } finally {
      setBusyId(null);
    }
  };

  const displayCount = (value) => {
    if (loading || value === null || !Number.isFinite(value)) return "—";
    return value.toLocaleString("en-IN");
  };

  const pendingApplications = applications.filter(
    (application) => application.status === "Pending"
  );

  return (
    <PageContainer>
      <style>{ADMIN_STYLES}</style>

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
            <h1 className="dashboard-name">
              {user?.name || "EcoLoop Admin"}
            </h1>
            <p className="dashboard-sub">
              Platform administration and Recycler approvals
            </p>
          </div>
        </div>
      </div>

      {actionAlert && (
        <div
          className="card"
          role="status"
          style={{
            marginBottom: "1.5rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "0.75rem"
          }}
        >
          <span>{actionAlert}</span>
          <button
            onClick={() => setActionAlert(null)}
            className="btn btn-outline btn-sm"
          >
            Dismiss
          </button>
        </div>
      )}

      {dataErrors.length > 0 && (
        <div className="card" role="alert" style={{ marginBottom: "1.5rem" }}>
          <strong>Some dashboard information could not be loaded.</strong>
          <ul className="admin-error-list">
            {dataErrors.map((error, index) => (
              <li key={index}>{error}</li>
            ))}
          </ul>
          <button
            onClick={loadData}
            className="btn btn-outline btn-sm admin-refresh-button"
            disabled={loading}
          >
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      )}

      <div className="dashboard-card" style={{ marginBottom: "1.5rem" }}>
        <div className="dashboard-card-header">
          <h3 className="dashboard-card-title">
            <Bell size={20} /> Admin login email notifications
          </h3>

          <label style={{ display: "inline-flex", alignItems: "center", gap: "0.6rem" }}>
            <input
              type="checkbox"
              checked={adminNotifications}
              disabled={notificationLoading}
              onChange={(event) =>
                handleNotificationPreference(event.target.checked)
              }
              aria-label="Enable Admin login email notifications"
            />
            <span>{adminNotifications ? "ON" : "OFF"}</span>
          </label>
        </div>

        <p>
          When enabled, Admins receive email alerts when users sign in.
          This preference is stored in Supabase for this Admin account.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "1.25rem",
          marginBottom: "2rem"
        }}
      >
        <StatCard
          icon={Users}
          value={displayCount(counts.citizens)}
          label="Registered Citizen Accounts"
        />
        <StatCard
          icon={Truck}
          value={displayCount(counts.pickups)}
          label="Registered Pickups"
        />
        <StatCard
          icon={FileCheck2}
          value={displayCount(counts.certificates)}
          label="Issued Disposal Certificates"
        />
        <StatCard
          icon={Scale}
          value={displayCount(counts.components)}
          label="Marketplace Catalog Parts"
        />
      </div>

      {/* RECYCLER APPLICATIONS */}
      <div className="dashboard-card">
        <div className="dashboard-card-header">
          <h3 className="dashboard-card-title">
            <Building2 size={20} style={{ color: "var(--color-primary)" }} />
            Pending Recycler Facility Authorizations
          </h3>

          <span className="badge-demo">
            {pendingApplications.length} pending
          </span>
        </div>

        <div className="admin-table-scroll">
          <table className="pickups-table admin-data-table">
            <thead>
              <tr>
                <th>Applicant</th>
                <th>Facility</th>
                <th>Submitted</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Review</th>
              </tr>
            </thead>

            <tbody>
              {applications.map((application) => (
                <tr key={application.user_id}>
                  <td className="applicant-cell">
                    <span className="applicant-name">
                      {application.profile?.full_name || "Name unavailable"}
                    </span>
                    <span className="applicant-email">
                      {application.profile?.email || "Email unavailable"}
                    </span>
                  </td>

                  <td className="facility-cell">
                    {application.facility_name || "Not provided"}
                  </td>

                  <td className="date-cell">
                    {application.submitted_at
                      ? new Date(application.submitted_at).toLocaleDateString()
                      : "Not recorded"}
                  </td>

                  <td className="status-cell">
                    <span
                      className={`status-badge ${
                        application.status === "Approved"
                          ? "status-verified"
                          : application.status === "Rejected"
                            ? "status-cancelled"
                            : "status-scheduled"
                      }`}
                    >
                      {application.status || "Unknown"}
                    </span>
                  </td>

                  <td className="action-cell">
                    {application.status === "Pending" ? (
                      <div>
                        <button
                          disabled={busyId !== null}
                          onClick={() => handleReview(application, true)}
                          className="btn btn-primary btn-sm"
                        >
                          <Check size={14} /> Approve
                        </button>

                        <button
                          disabled={busyId !== null}
                          onClick={() => handleReview(application, false)}
                          className="btn btn-danger btn-sm"
                        >
                          <XCircle size={14} /> Reject
                        </button>
                      </div>
                    ) : (
                      <div>
                        <button
                          disabled={busyId !== null}
                          onClick={() => handleResendEmail(application)}
                          className="btn btn-outline btn-sm"
                        >
                          Resend email
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}

              {!applications.length && (
                <tr>
                  <td colSpan="5" className="admin-empty-state">
                    {loading ? "Loading applications..." : "No Recycler applications found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CERTIFICATES LEDGER */}
      <div className="dashboard-card" style={{ marginTop: "1.5rem" }}>
        <div className="dashboard-card-header">
          <h3 className="dashboard-card-title">
            <FileCheck2 size={20} style={{ color: "var(--color-primary)" }} />
            Official Green E-Waste Certificates Ledger
          </h3>

          <Link to="/certificates" className="feature-link">
            View Certificate Portal →
          </Link>
        </div>

        <div className="admin-table-scroll">
          <table className="pickups-table admin-data-table certificates-table">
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
              {certificates.map((certificate) => (
                <tr key={certificate.id}>
                  <td className="cert-id">
                    <Link to={`/certificates/${certificate.id}`}>
                      {certificate.id || "—"}
                    </Link>
                  </td>

                  <td className="custody-cell">
                    {certificate.pickupId || "—"}
                  </td>

                  <td className="device-cell">
                    <strong>{certificate.itemName || "—"}</strong>
                  </td>

                  <td className="recycler-cell">
                    {certificate.recyclerName || "—"}
                  </td>

                  <td className="issue-date-cell">
                    {certificate.issueDate || "—"}
                  </td>

                  <td className="certificate-status">
                    <StatusBadge status={certificate.status || "Unknown"} />
                  </td>
                </tr>
              ))}

              {!certificates.length && (
                <tr>
                  <td colSpan="6" className="admin-empty-state">
                    {loading ? "Loading certificates..." : "No certificates to display."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </PageContainer>
  );
}
