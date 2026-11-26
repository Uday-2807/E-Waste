import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FileCheck2,
  Download,
  Eye,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  Leaf
} from "lucide-react";
import PageContainer from "../components/PageContainer";
import SectionHeading from "../components/SectionHeading";
import StatusBadge from "../components/StatusBadge";
import { getAllCertificates, downloadCertificatePDF } from "../services/certificateService";
import "../styles/certificate.css";

export default function Certificates() {
  const [certificates, setCertificates] = useState([]);
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    setCertificates(getAllCertificates());
  }, []);

  const handleDownload = (cert) => {
    setDownloadingId(cert.id);
    setTimeout(() => {
      try {
        downloadCertificatePDF(cert);
      } catch (err) {
        console.error("PDF download failed:", err);
      } finally {
        setDownloadingId(null);
      }
    }, 400);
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
      <div className="card" style={{ marginBottom: "2.5rem", padding: "1.75rem", backgroundColor: "#F7FAF8" }}>
        <h4 style={{ fontSize: "0.9rem", textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--color-primary)", fontWeight: 800, marginBottom: "1.25rem", textAlign: "center" }}>
          Certified Disposal Lifecycle
        </h4>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", backgroundColor: "var(--color-primary-light)", color: "var(--color-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, flexShrink: 0 }}>
              1
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: "0.875rem", color: "var(--color-dark)" }}>Pickup Requested</div>
              <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>Custody manifest opened</div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", backgroundColor: "var(--color-primary-light)", color: "var(--color-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, flexShrink: 0 }}>
              2
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: "0.875rem", color: "var(--color-dark)" }}>Device Collected</div>
              <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>Tamper seal verified</div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", backgroundColor: "var(--color-primary-light)", color: "var(--color-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, flexShrink: 0 }}>
              3
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: "0.875rem", color: "var(--color-dark)" }}>Recycler Audit</div>
              <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>Component & weight log</div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", backgroundColor: "var(--color-primary-light)", color: "var(--color-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, flexShrink: 0 }}>
              4
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: "0.875rem", color: "var(--color-dark)" }}>Certificate Issued</div>
              <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>Green verification complete</div>
            </div>
          </div>
        </div>
      </div>

      {/* Certificates Cards Grid */}
      <div className="cert-grid">
        {certificates.map((cert) => {
          const isPending = cert.status.includes("Pending");

          return (
            <div key={cert.id} className="cert-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
                <div>
                  <span style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", fontFamily: "monospace" }}>
                    {cert.id}
                  </span>
                  <h4 style={{ fontSize: "1.1rem", color: "var(--color-dark)", marginTop: "0.2rem" }}>
                    {cert.itemName}
                  </h4>
                </div>
                <StatusBadge status={cert.status} />
              </div>

              <div style={{ fontSize: "0.85rem", color: "var(--color-text-secondary)", marginBottom: "1.25rem", flexGrow: 1 }}>
                <div style={{ marginBottom: "0.4rem" }}>
                  <strong>Issued To:</strong> {cert.customerName}
                </div>
                <div style={{ marginBottom: "0.4rem" }}>
                  <strong>Authorized Recycler:</strong> {cert.recyclerName}
                </div>
                <div style={{ marginBottom: "0.4rem" }}>
                  <strong>Sanitization Method:</strong> {cert.sanitizationMethod}
                </div>
              </div>

              {/* Environmental Callout Badge */}
              {cert.carbonOffsetEstimate && !isPending && (
                <div style={{ backgroundColor: "var(--color-primary-light)", padding: "0.5rem 0.75rem", borderRadius: "var(--radius-sm)", fontSize: "0.8rem", color: "var(--color-primary)", fontWeight: 700, marginBottom: "1.25rem", display: "flex", alignItems: "center", gap: "0.35rem" }}>
                  <Leaf size={14} />
                  <span>{cert.carbonOffsetEstimate}</span>
                </div>
              )}

              <div style={{ display: "flex", gap: "0.5rem", marginTop: "auto" }}>
                <Link to={`/certificates/${cert.id}`} className="btn btn-outline btn-sm" style={{ flexGrow: 1 }}>
                  <Eye size={15} />
                  <span>View Details</span>
                </Link>

                {!isPending && (
                  <button
                    onClick={() => handleDownload(cert)}
                    disabled={downloadingId === cert.id}
                    className="btn btn-primary btn-sm"
                    title="Download Official PDF"
                  >
                    <Download size={15} />
                    <span>{downloadingId === cert.id ? "Generating..." : "PDF"}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </PageContainer>
  );
}

