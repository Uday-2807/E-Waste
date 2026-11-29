import { supabase } from "../lib/supabaseClient.js";
import { jsPDF } from "jspdf";

function mapCertificate(row) {
  if (!row) return null;

  return {
    id: row.id,
    pickupId: row.pickup_id,
    customerName: row.customer_name,
    itemName: row.item_name,
    category: row.category,
    serialNumber: row.serial_number,
    sanitizationMethod: row.sanitization_method,
    recyclerName: row.recycler_name,
    recyclerLicense: row.recycler_license,
    disposalOutcome: row.disposal_outcome,
    issueDate: row.issue_date,
    status: row.status,
    materialsRecovered: row.materials_recovered || [],
    carbonOffsetEstimate: row.carbon_offset_estimate,
    energySavedEstimate: row.energy_saved_estimate,
    signatory: row.signatory || {},
    verificationHash: row.verification_hash,
    createdAt: row.created_at
  };
}

function requireSupabase() {
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }
}

export async function fetchCertificatesAsync() {
  requireSupabase();

  // RLS determines which rows this user is allowed to receive.
  const { data, error } = await supabase
    .from("certificates")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data || []).map(mapCertificate);
}

export async function fetchCertificateByIdAsync(id) {
  requireSupabase();

  if (!id) return null;

  const { data, error } = await supabase
    .from("certificates")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;

  return mapCertificate(data);
}

// Async alias retained for pages that use the old function name.
export async function getCertificateById(id) {
  return fetchCertificateByIdAsync(id);
}

export async function getAllCertificates() {
  return fetchCertificatesAsync();
}

async function createVerificationHash(value) {
  const input = new TextEncoder().encode(value);

  if (globalThis.crypto?.subtle) {
    const digest = await globalThis.crypto.subtle.digest("SHA-256", input);

    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");
  }

  throw new Error(
    "Secure SHA-256 hashing is unavailable in this browser."
  );
}

/**
 * Issues a certificate for a verified pickup.
 * Only an assigned Recycler or Admin can issue it.
 */
export async function issueCertificate(pickupId, details = {}) {
  requireSupabase();

  if (!pickupId) {
    throw new Error("Pickup ID is required.");
  }

  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError) throw authError;

  if (!user) {
    throw new Error("Please sign in before issuing a certificate.");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, full_name, organization")
    .eq("id", user.id)
    .single();

  if (profileError) throw profileError;

  if (!["Recycler", "Admin"].includes(profile.role)) {
    throw new Error("Only an authorized Recycler or Admin can issue certificates.");
  }

  const { data: pickup, error: pickupError } = await supabase
    .from("pickups")
    .select("*")
    .eq("id", pickupId)
    .single();

  if (pickupError) throw pickupError;

  if (pickup.status !== "Verified") {
    throw new Error("A certificate can only be issued for a verified pickup.");
  }

  if (profile.role === "Recycler" && pickup.recycler_id !== user.id) {
    throw new Error("You are not assigned to this pickup.");
  }

  const { data: existing, error: existingError } = await supabase
    .from("certificates")
    .select("id")
    .eq("pickup_id", pickupId)
    .maybeSingle();

  if (existingError) throw existingError;

  if (existing) {
    throw new Error("A certificate already exists for this pickup.");
  }

  const certificateId =
    `CERT-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

  const materialsRecovered = details.materialsRecovered || [];

  const certificateData = {
    id: certificateId,
    pickup_id: pickupId,
    customer_name: details.customerName || pickup.full_name,
    item_name: details.itemName || pickup.item_name,
    category: details.category || pickup.category,
    serial_number: details.serialNumber || "Not provided",
    sanitization_method:
      details.sanitizationMethod ||
      "NIST SP 800-88 Compliant Sanitization",
    recycler_name:
      details.recyclerName ||
      profile.organization ||
      profile.full_name ||
      "Authorized Recycler",
    recycler_license: details.recyclerLicense || "Not provided",
    disposal_outcome:
      details.disposalOutcome ||
      "Secondary Material Reclamation & Component Salvaging",
    issue_date: new Date().toISOString().slice(0, 10),
    status: "Verified & Issued",
    materials_recovered: materialsRecovered,
    carbon_offset_estimate: details.carbonOffset || null,
    energy_saved_estimate: details.energySaved || null,
    signatory: details.signatory || {},
    verification_hash: await createVerificationHash(
      `${certificateId}|${pickupId}|${user.id}|${Date.now()}`
    )
  };

  const { data, error } = await supabase
    .from("certificates")
    .insert(certificateData)
    .select("*")
    .single();

  if (error) throw error;

  return mapCertificate(data);
}

/**
 * Generate a PDF for an authorized certificate record.
 */
export function downloadCertificatePDF(cert) {
  if (!cert?.id) {
    throw new Error("Valid certificate information is required.");
  }

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4"
  });

  const pageWidth = 210;
  const left = 20;
  const contentWidth = 170;
  let y = 20;

  const addWrappedText = (label, value, options = {}) => {
    const text = `${label}: ${value || "Not recorded"}`;
    const lines = doc.splitTextToSize(text, contentWidth);

    doc.setFont("helvetica", options.bold ? "bold" : "normal");
    doc.setFontSize(options.size || 10);
    doc.setTextColor(32, 55, 43);
    doc.text(lines, left, y);

    y += lines.length * 5 + (options.gap || 3);
  };

  doc.setDrawColor(33, 131, 75);
  doc.setLineWidth(1.5);
  doc.rect(10, 10, 190, 277);

  doc.setFillColor(33, 131, 75);
  doc.rect(12, 12, 186, 28, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("EcoLoop - Circular Economy Platform", 105, 24, {
    align: "center"
  });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("Demonstration Certificate of Responsible E-Waste Disposal", 105, 32, {
    align: "center"
  });

  y = 52;
  doc.setTextColor(20, 59, 38);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text("CERTIFICATE OF DISPOSAL & SANITIZATION", 105, y, {
    align: "center"
  });

  y += 9;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(`Certificate ID: ${cert.id}`, 105, y, { align: "center" });

  y += 6;
  doc.text(`Issue Date: ${cert.issueDate || "Not recorded"}`, 105, y, {
    align: "center"
  });

  y += 13;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("1. Hardware Custody & Verification", left, y);

  y += 8;
  addWrappedText("Issued To", cert.customerName);
  addWrappedText("Pickup Reference", cert.pickupId);
  addWrappedText("Device", cert.itemName);
  addWrappedText("Category", cert.category);
  addWrappedText("Serial Number", cert.serialNumber);

  y += 3;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("2. Sanitization & Processing", left, y);

  y += 8;
  addWrappedText("Sanitization Method", cert.sanitizationMethod);
  addWrappedText("Authorized Recycler", cert.recyclerName);
  addWrappedText("Recycler License", cert.recyclerLicense);
  addWrappedText("Disposal Outcome", cert.disposalOutcome);

  y += 3;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("3. Environmental Impact", left, y);

  y += 8;
  addWrappedText("Carbon Impact", cert.carbonOffsetEstimate);
  addWrappedText("Energy Saved", cert.energySavedEstimate);

  if (cert.materialsRecovered?.length) {
    y += 3;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("4. Materials Recovery Manifest", left, y);
    y += 8;

    cert.materialsRecovered.forEach((material) => {
      addWrappedText(
        material.material,
        `${material.weight || ""} - ${material.destination || ""}`
      );
    });
  }

  if (y > 245) {
    doc.addPage();
    y = 20;
  }

  y = Math.max(y + 5, 245);

  doc.setDrawColor(200, 215, 203);
  doc.line(left, y, pageWidth - left, y);

  y += 8;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("Signatory", left, y);

  y += 6;
  doc.setFont("helvetica", "normal");
  doc.text(cert.signatory?.name || "Authorized EcoLoop Representative", left, y);

  y += 5;
  doc.text(cert.signatory?.title || "Environmental Processing Representative", left, y);

  y += 10;
  doc.setFontSize(7);
  const hashLines = doc.splitTextToSize(
    `Verification Hash: ${cert.verificationHash || "Not recorded"}`,
    contentWidth
  );
  doc.text(hashLines, left, y);

  y += hashLines.length * 4 + 3;
  doc.text(
    "ACADEMIC PROTOTYPE ONLY - Not an official government certificate.",
    105,
    Math.min(y, 282),
    { align: "center" }
  );

  doc.save(`EcoLoop-Certificate-${cert.id}.pdf`);

  return true;
}