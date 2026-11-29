
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import {
  Truck,
  ScanLine,
  FileCheck2,
  ShoppingBag,
  ShieldCheck,
  Plus,
  ArrowRight
} from "lucide-react";

import PageContainer from "../components/PageContainer";
import StatusBadge from "../components/StatusBadge";
import EmptyState from "../components/EmptyState";

import { useAuth } from "../hooks/useAuth";
import { getAllPickups } from "../services/pickupService";
import { fetchCertificatesAsync } from "../services/certificateService";
import { getAllOrders } from "../services/marketplaceService";
import { getItem, STORAGE_KEYS } from "../services/storageService";

import { formatDate } from "../utils/formatDate";
import { formatINR } from "../utils/formatCurrency";

import "../styles/dashboard.css";

export default function Dashboard() {
  const { user } = useAuth();

  const [pickups, setPickups] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [orders, setOrders] = useState([]);
  const [wipeProgress, setWipeProgress] = useState({});

  const [loadingCertificates, setLoadingCertificates] = useState(true);

  useEffect(() => {
    let isMounted = true;

    // Load existing dashboard data
    try {
      const pickupData = getAllPickups();
      const orderData = getAllOrders();
      const wipeData = getItem(STORAGE_KEYS.DATA_WIPE, {});

      if (isMounted) {
        setPickups(Array.isArray(pickupData) ? pickupData : []);
        setOrders(Array.isArray(orderData) ? orderData : []);
        setWipeProgress(wipeData || {});
      }
    } catch (error) {
      console.error("Dashboard data loading failed:", error);
    }

    // Load certificates from Supabase
    async function loadCertificates() {
      try {
        const data = await fetchCertificatesAsync();

        if (isMounted) {
          setCertificates(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error("Dashboard certificate loading failed:", error);

        if (isMounted) {
          setCertificates([]);
        }
      } finally {
        if (isMounted) {
          setLoadingCertificates(false);
        }
      }
    }

    loadCertificates();

    return () => {
      isMounted = false;
    };
  }, []);

  const recentPickups = pickups.slice(0, 3);
  const recentOrders = orders.slice(0, 2);

  // Total completed data-wipe checklist steps
  const totalWipedSteps = Object.values(wipeProgress).reduce(
    (acc, list) => acc + (Array.isArray(list) ? list.length : 0),
    0
  );

  return (
    <PageContainer>
      {/* Profile Header */}
      <div className="dashboard-header-card">
        <div className="dashboard-user-info">
          <div className="dashboard-avatar">
            {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
          </div>

          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem"
              }}
            >
              <h1 className="dashboard-name">
                {user?.name || "Citizen Contributor"}
              </h1>

              <span className="badge-demo">
                {user?.role || "Customer"}
              </span>
            </div>

            <p className="dashboard-sub">
              {user?.email || "user@ecoloop.in"} &bull; Empowering Sustainable
              Circular Electronics
            </p>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "0.75rem",
            flexWrap: "wrap"
          }}
        >
          <Link
            to="/pickup"
            className="btn btn-secondary btn-sm"
            style={{
              backgroundColor: "#ffffff",
              color: "#143B26"
            }}
          >
            <Plus size={16} />
            <span>Schedule Pickup</span>
          </Link>

          <Link
            to="/scan"
            className="btn btn-outline btn-sm"
            style={{
              borderColor: "rgba(255,255,255,0.4)",
              color: "#ffffff"
            }}
          >
            <ScanLine size={16} />
            <span>AI Scan</span>
          </Link>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="dashboard-actions-grid">
        <Link to="/pickup" className="action-card-btn">
          <div className="action-card-icon">
            <Truck size={22} />
          </div>

          <div>
            <div className="action-card-title">Book Pickup</div>
            <div className="action-card-desc">
              Doorstep collection for old devices
            </div>
          </div>
        </Link>

        <Link to="/scan" className="action-card-btn">
          <div className="action-card-icon">
            <ScanLine size={22} />
          </div>

          <div>
            <div className="action-card-title">AI Camera Scan</div>
            <div className="action-card-desc">
              Instant hardware categorization
            </div>
          </div>
        </Link>

        <Link to="/data-wipe" className="action-card-btn">
          <div className="action-card-icon">
            <ShieldCheck size={22} />
          </div>

          <div>
            <div className="action-card-title">Data Sanitization</div>
            <div className="action-card-desc">
              {totalWipedSteps} checklist steps completed
            </div>
          </div>
        </Link>

        <Link to="/marketplace" className="action-card-btn">
          <div className="action-card-icon">
            <ShoppingBag size={22} />
          </div>

          <div>
            <div className="action-card-title">Shop Salvage</div>
            <div className="action-card-desc">
              Tested RAM, fans, and boards
            </div>
          </div>
        </Link>
      </div>

      {/* Main Dashboard Grid */}
      <div className="dashboard-grid-layout">
        {/* Left Column */}
        <div>
          {/* Recent Pickups */}
          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <h3 className="dashboard-card-title">
                <Truck
                  size={20}
                  style={{ color: "var(--color-primary)" }}
                />
                <span>My Active Pickups</span>
              </h3>

              <Link
                to="/my-pickups"
                className="feature-link"
                style={{ fontSize: "0.85rem" }}
              >
                <span>View All ({pickups.length})</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            {recentPickups.length === 0 ? (
              <EmptyState
                icon={Truck}
                title="No active collections"
                description="Schedule a doorstep collection for your retired tech."
                actionText="Schedule Now"
                actionLink="/pickup"
              />
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "1rem"
                }}
              >
                {recentPickups.map((p) => (
                  <div
                    key={p.id}
                    className="card"
                    style={{
                      padding: "1rem 1.25rem",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      backgroundColor: "var(--color-bg)"
                    }}
                  >
                    <div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem"
                        }}
                      >
                        <span
                          style={{
                            fontWeight: 700,
                            color: "var(--color-dark)",
                            fontSize: "0.95rem"
                          }}
                        >
                          {p.itemName}
                        </span>

                        <span
                          style={{
                            fontSize: "0.75rem",
                            color: "var(--color-text-muted)",
                            fontFamily: "monospace"
                          }}
                        >
                          ({p.id})
                        </span>
                      </div>

                      <div
                        style={{
                          fontSize: "0.8rem",
                          color: "var(--color-text-secondary)",
                          marginTop: "0.2rem"
                        }}
                      >
                        Slot: {formatDate(p.preferredDate)} &bull; {p.timeSlot}
                      </div>
                    </div>

                    <StatusBadge status={p.status} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Orders */}
          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <h3 className="dashboard-card-title">
                <ShoppingBag
                  size={20}
                  style={{ color: "var(--color-primary)" }}
                />
                <span>Recent Component Orders</span>
              </h3>

              <Link
                to="/orders"
                className="feature-link"
                style={{ fontSize: "0.85rem" }}
              >
                <span>View Orders ({orders.length})</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <p
                style={{
                  color: "var(--color-text-muted)",
                  fontSize: "0.9rem",
                  textAlign: "center",
                  padding: "1rem 0"
                }}
              >
                No component orders placed yet. Visit the{" "}
                <Link to="/marketplace">Marketplace</Link> to order components.
              </p>
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.75rem"
                }}
              >
                {recentOrders.map((ord) => (
                  <div
                    key={ord.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "0.75rem 0",
                      borderBottom: "1px dashed var(--color-border)",
                      fontSize: "0.9rem"
                    }}
                  >
                    <div>
                      <strong>{ord.id}</strong> ({ord.itemCount} items)

                      <div
                        style={{
                          fontSize: "0.775rem",
                          color: "var(--color-text-muted)"
                        }}
                      >
                        {formatDate(ord.createdAt)}
                      </div>
                    </div>

                    <div style={{ textAlign: "right" }}>
                      <strong>{formatINR(ord.totalRupees)}</strong>

                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: "var(--color-primary)"
                        }}
                      >
                        {ord.status}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div>
          {/* Disposal Certificates */}
          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <h3 className="dashboard-card-title">
                <FileCheck2
                  size={20}
                  style={{ color: "var(--color-primary)" }}
                />
                <span>Disposal Certificates</span>
              </h3>

              <Link
                to="/certificates"
                className="feature-link"
                style={{ fontSize: "0.85rem" }}
              >
                <span>All ({certificates.length})</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            {loadingCertificates ? (
              <p
                style={{
                  textAlign: "center",
                  padding: "1rem",
                  color: "var(--color-text-muted)"
                }}
              >
                Loading certificates...
              </p>
            ) : certificates.length === 0 ? (
              <p
                style={{
                  textAlign: "center",
                  padding: "1rem",
                  color: "var(--color-text-muted)",
                  fontSize: "0.9rem"
                }}
              >
                No disposal certificates available yet.
              </p>
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.75rem"
                }}
              >
                {certificates.slice(0, 3).map((c) => (
                  <Link
                    key={c.id}
                    to={`/certificates/${c.id}`}
                    style={{
                      display: "block",
                      padding: "0.85rem",
                      backgroundColor: "var(--color-bg)",
                      borderRadius: "var(--radius-md)",
                      border: "1px solid var(--color-border)"
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center"
                      }}
                    >
                      <span
                        style={{
                          fontWeight: 700,
                          fontSize: "0.85rem",
                          color: "var(--color-dark)"
                        }}
                      >
                        {c.itemName}
                      </span>

                      <StatusBadge status={c.status} />
                    </div>

                    <div
                      style={{
                        fontSize: "0.75rem",
                        color: "var(--color-text-muted)",
                        marginTop: "0.25rem"
                      }}
                    >
                      ID: {c.id} &bull; {c.issueDate}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Data Safety Reminder */}
          <div
            className="dashboard-card"
            style={{
              backgroundColor: "var(--color-primary-light)",
              borderColor: "#C8E6CE"
            }}
          >
            <div
              style={{
                display: "flex",
                gap: "0.75rem",
                alignItems: "flex-start"
              }}
            >
              <ShieldCheck
                size={24}
                style={{
                  color: "var(--color-primary)",
                  flexShrink: 0,
                  marginTop: 2
                }}
              />

              <div>
                <h4
                  style={{
                    fontSize: "1rem",
                    color: "var(--color-dark)",
                    marginBottom: "0.25rem"
                  }}
                >
                  Data Sanitization Reminder
                </h4>

                <p
                  style={{
                    fontSize: "0.85rem",
                    color: "var(--color-text-secondary)",
                    lineHeight: 1.5,
                    marginBottom: "0.75rem"
                  }}
                >
                  Always sign out of Apple/Google accounts before pickup to
                  avoid hardware lockout.
                </p>

                <Link to="/data-wipe" className="btn btn-primary btn-sm">
                  Open Sanitization Guide
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
