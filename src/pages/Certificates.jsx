
import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Download,
  Eye,
  Leaf,
  RefreshCw,
  FileCheck2
} from "lucide-react";

import PageContainer from "../components/PageContainer";
import SectionHeading from "../components/SectionHeading";
import StatusBadge from "../components/StatusBadge";

import {
  fetchCertificatesAsync,
  downloadCertificatePDF
} from "../services/certificateService";

import "../styles/certificate.css";

export default function Certificates() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [downloadingId, setDownloadingId] = useState(null);

  // Fetch only real certificate records from Supabase
  const loadCertificates = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage("");

      const data = await fetchCertificatesAsync();

      setCertificates(data || []);
    } catch (error) {
      console.error("Certificate loading failed:", error);

      setErrorMessage(
        error.message || "Unable to load certificates from Supabase."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCertificates();
  }, [loadCertificates]);

  // Download certificate PDF
  const handleDownload = async (cert) => {
    try {
      setDownloadingId(cert.id);
      setErrorMessage("");

      const success = await downloadCertificatePDF(cert);

      if (!success) {
        throw new Error("PDF generation failed. Please try again.");
      }
    } catch (error) {
      console.error("PDF download failed:", error);

      setErrorMessage(
        error.message || "Unable to download certificate PDF."
      );
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <PageContainer>
      <SectionHeading
        eyebrow="Verification & Compliance"
        title="Green Disposal Certificates"
        subtitle="Auditable proof of responsible recycling, secondary materials reclamation, and data sanitization."
        center
      />

      {/* Lifecycle Flow Visual */}
      <div
        className="card"
        style={{
          marginBottom: "2.5rem",
          padding: "1.75rem",
          backgroundColor: "#F7FAF8"
        }}
      >
        <h4
          style={{
            fontSize: "0.9rem",
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            color: "var(--color-primary)",
            fontWeight: 800,
            marginBottom: "1.25rem",
            textAlign: "center"
          }}
        >
          Certified Disposal Lifecycle
        </h4>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "1rem"
          }}
        >
          {[
            {
              number: 1,
              title: "Pickup Requested",
              description: "Custody manifest opened"
            },
            {
              number: 2,
              title: "Device Collected",
              description: "Device collection confirmed"
            },
            {
              number: 3,
              title: "Recycler Audit",
              description: "Component verification"
            },
            {
              number: 4,
              title: "Certificate Issued",
              description: "Green verification complete"
            }
          ].map((step) => (
            <div
              key={step.number}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.75rem"
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  backgroundColor: "var(--color-primary-light)",
                  color: "var(--color-primary)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  flexShrink: 0
                }}
              >
                {step.number}
              </div>

              <div>
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: "0.875rem",
                    color: "var(--color-dark)"
                  }}
                >
                  {step.title}
                </div>

                <div
                  style={{
                    fontSize: "0.75rem",
                    color: "var(--color-text-muted)"
                  }}
                >
                  {step.description}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Error Message */}
      {errorMessage && (
        <div
          className="card"
          style={{
            color: "#B91C1C",
            borderColor: "#FECACA",
            marginBottom: "1.5rem",
            padding: "1rem"
          }}
        >
          {errorMessage}
        </div>
      )}

      {/* Certificate List Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
          marginBottom: "1.25rem"
        }}
      >
        <h3
          style={{
            color: "var(--color-dark)",
            fontSize: "1.1rem",
            fontWeight: 700
          }}
        >
          Issued Certificates ({certificates.length})
        </h3>

        <button
          onClick={loadCertificates}
          disabled={loading}
          className="btn btn-outline btn-sm"
        >
          <RefreshCw size={15} />
          <span>{loading ? "Refreshing..." : "Refresh"}</span>
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div
          className="card"
          style={{
            textAlign: "center",
            padding: "3rem 1rem"
          }}
        >
          <RefreshCw
            size={28}
            style={{
              color: "var(--color-primary)",
              marginBottom: "0.75rem"
            }}
          />

          <p>Loading certificates from Supabase...</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && !errorMessage && certificates.length === 0 && (
        <div
          className="card"
          style={{
            textAlign: "center",
            padding: "3rem 1rem"
          }}
        >
          <FileCheck2
            size={42}
            style={{
              color: "var(--color-text-muted)",
              marginBottom: "1rem"
            }}
          />

          <h3 style={{ color: "var(--color-dark)" }}>
            No Certificates Yet
          </h3>

          <p
            style={{
              color: "var(--color-text-secondary)",
              marginTop: "0.5rem"
            }}
          >
            Certificates will appear here after a recycler successfully
            verifies a pickup.
          </p>
        </div>
      )}

      {/* Real Supabase Certificates */}
      {!loading && certificates.length > 0 && (
        <div className="cert-grid">
          {certificates.map((cert) => {
            const isPending = String(cert.status || "")
              .toLowerCase()
              .includes("pending");

            return (
              <div key={cert.id} className="cert-card">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: "0.75rem",
                    marginBottom: "1rem"
                  }}
                >
                  <div>
                    <span
                      style={{
                        fontSize: "0.75rem",
                        color: "var(--color-text-muted)",
                        fontFamily: "monospace"
                      }}
                    >
                      {cert.id}
                    </span>

                    <h4
                      style={{
                        fontSize: "1.1rem",
                        color: "var(--color-dark)",
                        marginTop: "0.2rem"
                      }}
                    >
                      {cert.itemName || "Electronic Device"}
                    </h4>
                  </div>

                  <StatusBadge status={cert.status} />
                </div>

                <div
                  style={{
                    fontSize: "0.85rem",
                    color: "var(--color-text-secondary)",
                    marginBottom: "1.25rem",
                    flexGrow: 1
                  }}
                >
                  <div style={{ marginBottom: "0.4rem" }}>
                    <strong>Issued To:</strong>{" "}
                    {cert.customerName || "Not recorded"}
                  </div>

                  <div style={{ marginBottom: "0.4rem" }}>
                    <strong>Authorized Recycler:</strong>{" "}
                    {cert.recyclerName || "Not recorded"}
                  </div>

                  <div style={{ marginBottom: "0.4rem" }}>
                    <strong>Sanitization Method:</strong>{" "}
                    {cert.sanitizationMethod || "Not recorded"}
                  </div>

                  <div style={{ marginBottom: "0.4rem" }}>
                    <strong>Pickup ID:</strong>{" "}
                    {cert.pickupId || "Not recorded"}
                  </div>

                  <div style={{ marginBottom: "0.4rem" }}>
                    <strong>Issue Date:</strong>{" "}
                    {cert.issueDate || "Not recorded"}
                  </div>
                </div>

                {/* Environmental Information */}
                {cert.carbonOffsetEstimate && !isPending && (
                  <div
                    style={{
                      backgroundColor: "var(--color-primary-light)",
                      padding: "0.5rem 0.75rem",
                      borderRadius: "var(--radius-sm)",
                      fontSize: "0.8rem",
                      color: "var(--color-primary)",
                      fontWeight: 700,
                      marginBottom: "1.25rem",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.35rem"
                    }}
                  >
                    <Leaf size={14} />
                    <span>{cert.carbonOffsetEstimate}</span>
                  </div>
                )}

                {/* Certificate Actions */}
                <div
                  style={{
                    display: "flex",
                    gap: "0.5rem",
                    marginTop: "auto"
                  }}
                >
                  <Link
                    to={`/certificates/${cert.id}`}
                    className="btn btn-outline btn-sm"
                    style={{ flexGrow: 1 }}
                  >
                    <Eye size={15} />
                    <span>View Details</span>
                  </Link>

                  {!isPending && (
                    <button
                      onClick={() => handleDownload(cert)}
                      disabled={downloadingId === cert.id}
                      className="btn btn-primary btn-sm"
                      title="Download Certificate PDF"
                    >
                      <Download size={15} />

                      <span>
                        {downloadingId === cert.id
                          ? "Generating..."
                          : "PDF"}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </PageContainer>
  );
}
