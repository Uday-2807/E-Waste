/**
 * Certificate Service for EcoLoop
 * Manages green sustainability & data-sanitization certificates and PDF generation
 */
import { getItem, setItem, STORAGE_KEYS } from "./storageService.js";
import { SAMPLE_CERTIFICATES } from "../data/sampleCertificates.js";
import { jsPDF } from "jspdf";

function initCertificates() {
  const existing = getItem(STORAGE_KEYS.CERTIFICATES, null);
  if (!existing || !Array.isArray(existing) || existing.length === 0) {
    setItem(STORAGE_KEYS.CERTIFICATES, SAMPLE_CERTIFICATES);
    return SAMPLE_CERTIFICATES;
  }
  return existing;
}

export function getAllCertificates() {
  return initCertificates();
}

export function getCertificateById(id) {
  const certs = getAllCertificates();
  return certs.find((c) => c.id === id) || null;
}

/**
 * Issues a new certificate for a verified pickup
 * @param {string} pickupId 
 * @param {object} details 
 * @returns {object}
 */
export function issueCertificate(pickupId, details) {
  const certs = getAllCertificates();
  const certId = `CERT-2026-${Math.floor(100 + Math.random() * 900)}`;

  const newCert = {
    id: certId,
    pickupId: pickupId,
    customerName: details.customerName || "EcoLoop Contributor",
    itemName: details.itemName || "Consumer Electronics Hardware",
    category: details.category || "General Electronics",
    serialNumber: details.serialNumber || `SN-${Math.floor(10000 + Math.random() * 90000)}`,
    sanitizationMethod: details.sanitizationMethod || "NIST SP 800-88 Compliant Sanitization",
    recyclerName: details.recyclerName || "Karnataka State E-Waste Authorized Processor #04",
    recyclerLicense: "KSPCB/E-WASTE/2026/AUTH-088",
    disposalOutcome: details.disposalOutcome || "Secondary Material Reclamation & Component Salvaging",
    issueDate: new Date().toISOString().split("T")[0],
    status: "Verified & Issued",
    materialsRecovered: details.materialsRecovered || [
      { material: "Metals (Copper / Aluminum)", weight: "320g", destination: "Smelting Foundry" },
      { material: "Polymers", weight: "240g", destination: "Polymer Recycling" },
      { material: "PCBs & Semiconductors", weight: "110g", destination: "Precious Metals Recovery" }
    ],
    carbonOffsetEstimate: details.carbonOffset || "12.8 kg CO₂e avoided",
    energySavedEstimate: details.energySaved || "31.2 kWh saved",
    signatory: {
      name: "Dr. K. S. Ramanathan",
      title: "Chief Technical Auditor, Certified Environmental Assessor",
      organization: "Karnataka State Pollution Control Board Recognized Auditor"
    },
    verificationHash: `SHA256: ${Math.random().toString(36).substring(2)}${Math.random().toString(36).substring(2)}4e9f78a2e1d09bc872e4159f81d1130d24c8b6a37e1a`,
    disclaimer: "ACADEMIC DEMO ONLY: This certificate is generated for the EcoLoop college capstone project. In a production deployment, this document is signed using asymmetric cryptographic certificates by authorized recyclers."
  };

  const updated = [newCert, ...certs];
  setItem(STORAGE_KEYS.CERTIFICATES, updated);
  return newCert;
}

/**
 * Downloads a client-side formatted PDF for the given certificate
 * @param {object} cert 
 */
export function downloadCertificatePDF(cert) {
  try {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4"
    });

    // Page dimensions: 210 x 297 mm
    // Green Border Frame
    doc.setDrawColor(33, 131, 75); // #21834B
    doc.setLineWidth(1.5);
    doc.rect(10, 10, 190, 277);

    doc.setDrawColor(20, 59, 38); // #143B26
    doc.setLineWidth(0.5);
    doc.rect(12, 12, 186, 273);

    // Top Header
    doc.setFillColor(33, 131, 75);
    doc.rect(12, 12, 186, 28, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text("EcoLoop — Circular Economy Platform", 105, 24, { align: "center" });

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Official Demonstration Certificate of Responsible E-Waste Disposal", 105, 32, { align: "center" });

    // Certificate Title
    doc.setTextColor(20, 59, 38);
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("CERTIFICATE OF DISPOSAL & SANITIZATION", 105, 52, { align: "center" });

    doc.setFontSize(11);
    doc.setTextColor(100, 114, 104);
    doc.setFont("helvetica", "normal");
    doc.text(`Certificate Identifier: ${cert.id}`, 105, 58, { align: "center" });
    doc.text(`Issue Date: ${cert.issueDate}  |  Status: ${cert.status}`, 105, 64, { align: "center" });

    // Horizontal Rule
    doc.setDrawColor(228, 236, 229);
    doc.setLineWidth(0.5);
    doc.line(20, 70, 190, 70);

    // Customer & Device Details
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(20, 59, 38);
    doc.text("1. Item & Custody Verification", 20, 78);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(32, 55, 43);
    doc.text(`Issued To: ${cert.customerName}`, 25, 86);
    doc.text(`Pickup Reference: ${cert.pickupId}`, 25, 92);
    doc.text(`Device Name: ${cert.itemName}`, 25, 98);
    doc.text(`Category: ${cert.category}`, 25, 104);
    doc.text(`Hardware Serial / IMEI: ${cert.serialNumber || "N/A"}`, 25, 110);

    // Processing Details
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(20, 59, 38);
    doc.text("2. Data Sanitization & Material Reclamation", 20, 122);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(32, 55, 43);
    doc.text(`Sanitization Standard: ${cert.sanitizationMethod}`, 25, 130);
    doc.text(`Authorized Recycler: ${cert.recyclerName}`, 25, 136);
    doc.text(`State License / Reg: ${cert.recyclerLicense || "Approved"}`, 25, 142);
    doc.text(`Disposal Outcome: ${cert.disposalOutcome}`, 25, 148);

    // Environmental Impact Section
    doc.setFillColor(239, 249, 240); // Light green background
    doc.roundedRect(20, 156, 170, 32, 3, 3, "F");

    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(33, 131, 75);
    doc.text("Estimated Environmental Impact Avoided", 105, 164, { align: "center" });

    doc.setFontSize(10);
    doc.setTextColor(20, 59, 38);
    doc.text(`Greenhouse Gases Prevented: ${cert.carbonOffsetEstimate}`, 30, 174);
    doc.text(`Industrial Energy Conserved: ${cert.energySavedEstimate}`, 30, 180);

    // Materials Breakdown Table
    if (cert.materialsRecovered && cert.materialsRecovered.length > 0) {
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(20, 59, 38);
      doc.text("3. Materials Recovery Manifest", 20, 198);

      let currentY = 206;
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.text("Recovered Fraction", 25, currentY);
      doc.text("Estimated Mass", 95, currentY);
      doc.text("Circular Destination", 135, currentY);

      doc.setDrawColor(200, 215, 203);
      doc.line(25, currentY + 2, 185, currentY + 2);
      currentY += 7;

      doc.setFont("helvetica", "normal");
      cert.materialsRecovered.forEach((mat) => {
        doc.text(mat.material, 25, currentY);
        doc.text(mat.weight, 95, currentY);
        doc.text(mat.destination, 135, currentY);
        currentY += 6;
      });
    }

    // Signatures
    doc.setDrawColor(228, 236, 229);
    doc.line(20, 246, 190, 246);

    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(20, 59, 38);
    doc.text("Certified Environmental Auditor:", 25, 254);
    doc.setFont("helvetica", "normal");
    doc.text(cert.signatory?.name || "Dr. K. S. Ramanathan", 25, 260);
    doc.text(cert.signatory?.title || "Lead Technical Assessor", 25, 265);

    // Digital Hash Stamp
    doc.setFontSize(7);
    doc.setTextColor(100, 114, 104);
    doc.text(`Verification Hash: ${cert.verificationHash}`, 105, 274, { align: "center" });
    doc.text("ACADEMIC PROTOTYPE ONLY - Simulates CPCB / SPCB E-Waste Rules (2022) Certified Workflow.", 105, 278, { align: "center" });

    doc.save(`EcoLoop-Certificate-${cert.id}.pdf`);
    return true;
  } catch (err) {
    console.error("Failed to generate PDF:", err);
    throw err;
  }
}

