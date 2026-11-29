import React, {
  useState,
  useEffect,
  useCallback
} from "react";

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

  const loadCertificates = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const data = await fetchCertificatesAsync();
      setCertificates(data || []);
    } catch (error) {
      console.error("Certificate loading failed:", error);
      setCertificates([]);
      setErrorMessage(
        error.message || "Unable to load certificates."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCertificates();
  }, [loadCertificates]);

  const handleDownload = async (certificate) => {
    try {
      setDownloadingId(certificate.id);
      setErrorMessage("");

      const result = downloadCertificatePDF(certificate);

      if (!result) {
        throw new Error("PDF generation failed.");
      }
    } catch (error) {
      console.error("PDF download failed:", error);
      setErrorMessage(
        error.message || "Unable to download the certificate."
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
        subtitle="Records of responsible recycling, material recovery and data sanitization."
        center
      />

      <div
        className="card"
        style={{
          marginBottom: "2rem",
          padding: "1.5rem",
          backgroundColor: "#F7FAF8"
        }}
      >
        <h4
          style={{
            textAlign: "center",
            color: "var(--color-primary)",
            marginBottom: "1rem"
          }}
        >
          Certified Disposal Lifecycle
        </h4>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "1rem"
          }}
        >
          {[
            "Pickup Requested",
            "Device Collected",
            "Recycler Audit",
            "Certificate Issued"
          ].map((step, index) => (
            <div
              key={step}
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
                {index + 1}
              </div>

              <strong style={{ fontSize: "0.875rem" }}>
                {step}
              </strong>
            </div>
          ))}
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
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
          Your Accessible Certificates ({certificates.length})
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
          <p>Loading your certificates...</p>
        </div>
      )}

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
            No Certificates Found
          </h3>

          <p
            style={{
              color: "var(--color-text-secondary)",
              marginTop: "0.5rem"
            }}
          >
            Certificates for your accessible pickups will appear here
            after verification and issuance.
          </p>
        </div>
      )}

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
                    <strong>Recycler:</strong>{" "}
                    {cert.recyclerName || "Not recorded"}
                  </div>

                  <div style={{ marginBottom: "0.4rem" }}>
                    <strong>Sanitization:</strong>{" "}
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

                <div
                  style={{
                    display: "flex",
                    gap: "0.5rem",
                    marginTop: "auto"
                  }}
                >
                  <Link
                    to={`/certificates/${encodeURIComponent(cert.id)}`}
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
                        {downloadingId === cert.id ? "Generating..." : "PDF"}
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