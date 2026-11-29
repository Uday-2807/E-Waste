
/**
 * Certificate Service for EcoLoop
 * Generates certificates for verified pickups and stores them in Supabase.
 */

import { supabase } from "../lib/supabaseClient.js";
import { getItem, setItem, STORAGE_KEYS } from "./storageService.js";

/* --------------------------------
   Helpers
--------------------------------- */

function getCachedCertificates() {
  const certificates = getItem(STORAGE_KEYS.CERTIFICATES, []);
  return Array.isArray(certificates) ? certificates : [];
}

function mapCertificate(c) {
  return {
    id: c.id,
    pickupId: c.pickup_id,
    customerName: c.customer_name,
    itemName: c.item_name,
    category: c.category,
    serialNumber: c.serial_number,
    sanitizationMethod: c.sanitization_method,
    recyclerName: c.recycler_name,
    recyclerLicense: c.recycler_license,
    disposalOutcome: c.disposal_outcome,
    issueDate: c.issue_date,
    status: c.status,
    materialsRecovered: c.materials_recovered || [],
    carbonOffsetEstimate: c.carbon_offset_estimate,
    energySavedEstimate: c.energy_saved_estimate,
    signatory: c.signatory || {},
    verificationHash: c.verification_hash
  };
}

function generateCertificateId() {
  const uniquePart =
    globalThis.crypto?.randomUUID?.().replace(/-/g, "").slice(0, 12) ||
    `${Date.now()}${Math.random().toString(36).slice(2, 8)}`;

  return `CERT-${new Date().getFullYear()}-${uniquePart.toUpperCase()}`;
}

async function generateVerificationHash(payload) {
  if (!globalThis.crypto?.subtle) {
    throw new Error(
      "Secure SHA-256 generation is unavailable in this browser."
    );
  }

  const encoded = new TextEncoder().encode(JSON.stringify(payload));
  const hashBuffer = await globalThis.crypto.subtle.digest(
    "SHA-256",
    encoded
  );

  const hashHex = Array.from(new Uint8Array(hashBuffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  return `SHA256:${hashHex}`;
}

/* --------------------------------
   Read certificates
--------------------------------- */

export function getAllCertificates() {
  return getCachedCertificates();
}

export async function fetchCertificatesAsync() {
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const { data, error } = await supabase
    .from("certificates")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Certificate fetch failed:", error);
    throw error;
  }

  const certificates = (data || []).map(mapCertificate);

  // An empty database must return an empty list, not demo certificates.
  setItem(STORAGE_KEYS.CERTIFICATES, certificates);

  return certificates;
}

export function getCertificateById(id) {
  return getCachedCertificates().find((cert) => cert.id === id) || null;
}

/* --------------------------------
   Issue certificate
--------------------------------- */

export async function issueCertificate(pickupId, details = {}) {
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  if (!pickupId) {
    throw new Error("Pickup ID is required.");
  }

  // Confirm that this pickup exists and has been verified.
  const { data: pickup, error: pickupError } = await supabase
    .from("pickups")
    .select("id, status")
    .eq("id", pickupId)
    .maybeSingle();

  if (pickupError) {
    throw new Error(`Could not verify pickup: ${pickupError.message}`);
  }

  if (!pickup) {
    throw new Error("Pickup record was not found.");
  }

  if (String(pickup.status).toLowerCase() !== "verified") {
    throw new Error(
      "A certificate can only be issued after a pickup is Verified."
    );
  }

  // Prevent issuing another certificate for the same pickup.
  const { data: existing, error: existingError } = await supabase
    .from("certificates")
    .select("id")
    .eq("pickup_id", pickupId)
    .maybeSingle();

  if (existingError) {
    throw new Error(
      `Could not check existing certificates: ${existingError.message}`
    );
  }

  if (existing) {
    throw new Error(
      `A certificate already exists for this pickup: ${existing.id}`
    );
  }

  // Required database fields must have real supplied values.
  const customerName = details.customerName?.trim();
  const itemName = details.itemName?.trim();
  const category = details.category?.trim();
  const recyclerName = details.recyclerName?.trim();

  if (!customerName || !itemName || !category || !recyclerName) {
    throw new Error(
      "Customer name, item name, category and recycler name are required."
    );
  }

  const certificateId = generateCertificateId();
  const issueDate = new Date().toISOString().split("T")[0];

  const certificatePayload = {
    id: certificateId,
    pickup_id: pickupId,
    customer_name: customerName,
    item_name: itemName,
    category,
    serial_number: details.serialNumber?.trim() || "Not recorded",
    sanitization_method: details.sanitizationMethod || null,
    recycler_name: recyclerName,
    recycler_license: details.recyclerLicense || null,
    disposal_outcome: details.disposalOutcome || null,
    issue_date: issueDate,
    status: "Verified & Issued",
    materials_recovered: Array.isArray(details.materialsRecovered)
      ? details.materialsRecovered
      : [],
    carbon_offset_estimate: details.carbonOffset || null,
    energy_saved_estimate: details.energySaved || null,
    signatory: details.signatory || {},
    verification_hash: ""
  };

  // Hash the certificate data before inserting it.
  certificatePayload.verification_hash =
    await generateVerificationHash(certificatePayload);

  // Insert into Supabase. Do not report success if this fails.
  const { data, error } = await supabase
    .from("certificates")
    .insert(certificatePayload)
    .select()
    .single();

  if (error) {
    console.error("Certificate insertion failed:", error);
    throw new Error(`Certificate could not be saved: ${error.message}`);
  }

  const newCertificate = mapCertificate(data);

  // Update local cache only after successful database insertion.
  const cachedCertificates = getCachedCertificates();

  setItem(STORAGE_KEYS.CERTIFICATES, [
    newCertificate,
    ...cachedCertificates.filter(
      (cert) => cert.id !== newCertificate.id
    )
  ]);

  return newCertificate;
}

/* --------------------------------
   Download certificate PDF
--------------------------------- */

export async function downloadCertificatePDF(cert) {
  try {
    const { jsPDF } = await import("jspdf");

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4"
    });

    const safe = (value) =>
      value === null || value === undefined || value === ""
        ? "Not recorded"
        : String(value);

    doc.setFillColor(248, 250, 248);
    doc.rect(0, 0, 210, 297, "F");

    doc.setDrawColor(46, 125, 50);
    doc.setLineWidth(1.5);
    doc.rect(10, 10, 190, 277);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(46, 125, 50);
    doc.text("ECOLOOP RECYCLING CERTIFICATE", 105, 30, {
      align: "center"
    });

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(80, 80, 80);
    doc.text("Environmental Disposal & Resource Recovery Record", 105, 38, {
      align: "center"
    });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(30, 30, 30);
    doc.text(`Certificate ID: ${safe(cert.id)}`, 20, 52);

    doc.setFont("helvetica", "normal");
    doc.text(`Issue Date: ${safe(cert.issueDate)}`, 150, 52);

    doc.setDrawColor(200, 200, 200);
    doc.line(20, 58, 190, 58);

    let y = 70;

    const addSection = (heading, lines) => {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text(heading, 20, y);
      y += 8;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);

      lines.forEach((line) => {
        const wrapped = doc.splitTextToSize(line, 165);
        doc.text(wrapped, 25, y);
        y += wrapped.length * 5 + 2;
      });

      y += 4;
    };

    addSection("Beneficiary & Hardware Details", [
      `Customer: ${safe(cert.customerName)}`,
      `Item: ${safe(cert.itemName)}`,
      `Category: ${safe(cert.category)}`,
      `Serial Number: ${safe(cert.serialNumber)}`
    ]);

    addSection("Processing & Sanitization", [
      `Sanitization Method: ${safe(cert.sanitizationMethod)}`,
      `Recycler: ${safe(cert.recyclerName)}`,
      `Recycler License: ${safe(cert.recyclerLicense)}`,
      `Disposal Outcome: ${safe(cert.disposalOutcome)}`
    ]);

    doc.setFont("helvetica", "bold");
    doc.text("Materials Recovered", 20, y);
    y += 8;

    doc.setFont("helvetica", "normal");

    const materials = cert.materialsRecovered || [];

    if (materials.length === 0) {
      doc.text("No material recovery details recorded.", 25, y);
      y += 7;
    } else {
      materials.forEach((material) => {
        const line = `${safe(material.material)} | ${safe(
          material.weight
        )} | ${safe(material.destination)}`;

        const wrapped = doc.splitTextToSize(line, 165);
        doc.text(wrapped, 25, y);
        y += wrapped.length * 5 + 2;
      });
    }

    y += 5;

    doc.setFont("helvetica", "bold");
    doc.text(
      `Carbon Offset Estimate: ${safe(cert.carbonOffsetEstimate)}`,
      25,
      y
    );
    y += 7;

    doc.text(
      `Energy Saved Estimate: ${safe(cert.energySavedEstimate)}`,
      25,
      y
    );
    y += 12;

    if (y > 245) {
      doc.addPage();
      y = 25;
    }

    doc.setFont("courier", "normal");
    doc.setFontSize(7);
    doc.setTextColor(90, 90, 90);

    const hashLines = doc.splitTextToSize(
      `SHA-256 Verification Hash: ${safe(cert.verificationHash)}`,
      165
    );

    doc.text(hashLines, 105, y, { align: "center" });
    y += hashLines.length * 4 + 10;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);

    const signatoryName = cert.signatory?.name || "Not recorded";
    const signatoryTitle = cert.signatory?.title || "";

    doc.text(
      `Signatory: ${signatoryName}${signatoryTitle ? `, ${signatoryTitle}` : ""}`,
      105,
      y,
      { align: "center" }
    );

    doc.save(`${safe(cert.id)}-EcoLoop-Certificate.pdf`);

    return true;
  } catch (error) {
    console.error("PDF generation failed:", error);
    return false;
  }
}
