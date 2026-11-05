import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Download,
  Recycle,
  ShieldCheck,
  CheckCircle,
  FileCheck2,
  Leaf,
  Scale
} from "lucide-react";
import PageContainer from "../components/PageContainer";
import StatusBadge from "../components/StatusBadge";
import { getCertificateById, downloadCertificatePDF } from "../services/certificateService";
import "../styles/certificate.css";

export default function CertificateDetails() {
  const { id } = useParams();
  const [cert, setCert] = useState(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    setCert(getCertificateById(id));
  }, [id]);

  if (!cert) {
    return (
      <PageContainer>
        <div style={{ textAlign: "center", padding: "4rem 1rem" }}>
          <h2>Certificate Not Found</h2>
          <p style={{ color: "var(--color-text-secondary)", margin: "1rem 0 1.5rem" }}>
            No certificate record found matching ID: {id}.
          </p>
          <Link to="/certificates" className="btn btn-primary">
            <ArrowLeft size={16} />
            <span>Return to Certificates List</span>
          </Link>
        </div>
      </PageContainer>
    );
  }

  const handleDownload = () => {
    setDownloading(true);
    setTimeout(() => {
      try {
        downloadCertificatePDF(cert);
      } catch (err) {
        console.error("PDF download failed:", err);
      } finally {
        setDownloading(false);
      }
    }, 400);
  };

  return (
    <PageContainer>
      {/* Top Action Bar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
        <Link to="/certificates" className="btn btn-outline btn-sm">
          <ArrowLeft size={16} />
          <span>Back to All Certificates</span>
        </Link>

        {cert.status !== "Verification Pending" && (
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="btn btn-primary btn-sm"
          >
            <Download size={16} />
            <span>{downloading ? "Preparing PDF..." : "Download Official PDF"}</span>
          </button>
        )}
      </div>

      {/* Formal Green Parchment Certificate View */}
      <div className="cert-document-wrapper">
        <div className="cert-document-inner-border">
          {/* Official Seal */}
          <div className="cert-seal">
            <Recycle size={36} strokeWidth={2.4} />
          </div>

          <div className="cert-doc-header">
            <h1 className="cert-doc-title">Certificate of Disposal & Sanitization</h1>
            <p className="cert-doc-subtitle">
              EcoLoop Circular Economy Platform &bull; Certified E-Waste Management Prototype
            </p>
            <div style={{ marginTop: "0.75rem", display: "flex", justifyContent: "center", gap: "1rem", alignItems: "center" }}>
              <span style={{ fontFamily: "monospace", fontSize: "0.9rem", color: "var(--color-text-muted)" }}>
                ID: {cert.id}
              </span>
              <StatusBadge status={cert.status} />
            </div>
          </div>

          {/* Customer & Custody Details */}
          <div style={{ marginBottom: "2rem" }}>
            <h3 style={{ fontSize: "1.1rem", color: "var(--color-dark)", marginBottom: "0.75rem", borderBottom: "1px solid var(--color-border)", paddingBottom: "0.4rem" }}>
              1. Hardware Custody & Verification
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", fontSize: "0.9rem" }}>
              <div>
                <span style={{ color: "var(--color-text-muted)", display: "block" }}>Issued In Favor Of:</span>
                <strong>{cert.customerName}</strong>
              </div>
              <div>
                <span style={{ color: "var(--color-text-muted)", display: "block" }}>Pickup Reference:</span>
                <strong>{cert.pickupId}</strong>
              </div>
              <div>
                <span style={{ color: "var(--color-text-muted)", display: "block" }}>Device Specification:</span>
                <strong>{cert.itemName}</strong>
              </div>
              <div>
                <span style={{ color: "var(--color-text-muted)", display: "block" }}>Hardware Category:</span>
                <strong>{cert.category}</strong>
              </div>
              <div>
                <span style={{ color: "var(--color-text-muted)", display: "block" }}>Serial / IMEI Hash:</span>
                <span style={{ fontFamily: "monospace" }}>{cert.serialNumber}</span>
              </div>
              <div>
                <span style={{ color: "var(--color-text-muted)", display: "block" }}>Issue Date:</span>
                <strong>{cert.issueDate}</strong>
              </div>
            </div>
          </div>

          {/* Processing Methodology */}
          <div style={{ marginBottom: "2rem" }}>
            <h3 style={{ fontSize: "1.1rem", color: "var(--color-dark)", marginBottom: "0.75rem", borderBottom: "1px solid var(--color-border)", paddingBottom: "0.4rem" }}>
              2. Sanitization Standard & Authorized Facility
            </h3>
            <div style={{ fontSize: "0.9rem", lineHeight: 1.6 }}>
              <p><strong>Sanitization Method:</strong> {cert.sanitizationMethod}</p>
              <p><strong>Authorized Processing Facility:</strong> {cert.recyclerName}</p>
              <p><strong>Regulatory License:</strong> {cert.recyclerLicense}</p>
              <p><strong>Downstream Reclamation Outcome:</strong> {cert.disposalOutcome}</p>
            </div>
          </div>

          {/* Environmental Avoidance Callout */}
          <div style={{ backgroundColor: "var(--color-primary-light)", padding: "1.25rem", borderRadius: "var(--radius-md)", marginBottom: "2rem", border: "1px solid #D1EBD4" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--color-primary)", fontWeight: 700, marginBottom: "0.5rem" }}>
              <Leaf size={18} />
              <span>Verified Ecological Impact Avoided</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", fontSize: "0.9rem" }}>
              <div>
                <span style={{ color: "var(--color-text-secondary)" }}>Carbon Footprint Prevented:</span>
                <div style={{ fontWeight: 800, color: "var(--color-dark)", fontSize: "1.05rem" }}>
                  {cert.carbonOffsetEstimate}
                </div>
              </div>
              <div>
                <span style={{ color: "var(--color-text-secondary)" }}>Primary Energy Conserved:</span>
                <div style={{ fontWeight: 800, color: "var(--color-dark)", fontSize: "1.05rem" }}>
                  {cert.energySavedEstimate}
                </div>
              </div>
            </div>
          </div>

          {/* Materials Breakdown */}
          {cert.materialsRecovered && cert.materialsRecovered.length > 0 && (
            <div style={{ marginBottom: "2rem" }}>
              <h3 style={{ fontSize: "1.1rem", color: "var(--color-dark)", marginBottom: "0.75rem", borderBottom: "1px solid var(--color-border)", paddingBottom: "0.4rem" }}>
                3. Materials Recovery Manifest
              </h3>
              <table className="manifest-table">
                <thead>
                  <tr>
                    <th>Recovered Fraction</th>
                    <th>Recovered Mass</th>
                    <th>Downstream Circular Destination</th>
                  </tr>
                </thead>
                <tbody>
                  {cert.materialsRecovered.map((mat, i) => (
                    <tr key={i}>
                      <td><strong>{mat.material}</strong></td>
                      <td>{mat.weight}</td>
                      <td>{mat.destination}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Signatures */}
          <div className="cert-signatures-row">
            <div className="signature-box">
              <div className="signature-line" />
              <div className="signature-name">{cert.signatory?.name}</div>
              <div className="signature-title">{cert.signatory?.title}</div>
              <div className="signature-title">{cert.signatory?.organization}</div>
            </div>

            <div className="signature-box" style={{ textAlign: "right", alignItems: "flex-end" }}>
              <div className="signature-line" />
              <div className="signature-name">Authorized EcoLoop Registrar</div>
              <div className="signature-title">Central Verification Registry</div>
            </div>
          </div>

          {/* Digital Stamp Hash & Disclaimer */}
          <div style={{ marginTop: "2rem", paddingTop: "1rem", borderTop: "1px dashed var(--color-border)", textAlign: "center", fontSize: "0.75rem", color: "var(--color-text-muted)" }}>
            <div style={{ fontFamily: "monospace", marginBottom: "0.35rem" }}>{cert.verificationHash}</div>
            <div>{cert.disclaimer}</div>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}

