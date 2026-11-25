/**
 * Pickup Request Service for EcoLoop
 * Supports real-time Supabase sync with transparent offline/localStorage fallback
 */
import { supabase } from "../lib/supabaseClient.js";
import { getItem, setItem, STORAGE_KEYS } from "./storageService.js";
import { SAMPLE_PICKUPS } from "../data/samplePickups.js";

/**
 * Initialize storage with default sample pickups if none exist
 */
function initPickups() {
  const existing = getItem(STORAGE_KEYS.PICKUPS, null);
  if (!existing || !Array.isArray(existing) || existing.length === 0) {
    setItem(STORAGE_KEYS.PICKUPS, SAMPLE_PICKUPS);
    return SAMPLE_PICKUPS;
  }
  return existing;
}

/**
 * Retrieve all registered pickup requests
 * @returns {Array}
 */
export function getAllPickups() {
  return initPickups();
}

/**
 * Async fetch pickups from Supabase with localStorage fallback
 */
export async function fetchPickupsAsync() {
  try {
    const { data, error } = await supabase
      .from("pickups")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data && data.length > 0) {
      // Map Supabase snake_case columns to frontend camelCase
      const mapped = data.map((p) => ({
        id: p.id,
        itemName: p.item_name,
        category: p.category,
        brandModel: p.brand_model,
        condition: p.condition,
        quantity: p.quantity,
        estimatedWeight: p.estimated_weight,
        fullName: p.full_name,
        phone: p.phone,
        email: p.email,
        address: p.address,
        city: p.city,
        pincode: p.pincode,
        preferredDate: p.preferred_date,
        timeSlot: p.time_slot,
        instructions: p.instructions,
        status: p.status,
        createdAt: p.created_at,
        recyclerName: p.recycler_name,
        recyclerId: p.recycler_id,
        canCancel: p.can_cancel,
        certificateId: p.certificate_id,
        notes: p.notes
      }));
      setItem(STORAGE_KEYS.PICKUPS, mapped);
      return mapped;
    }
  } catch (err) {
    console.warn("Error fetching pickups from Supabase, using local state:", err);
  }
  return getAllPickups();
}

/**
 * Find a specific pickup by its unique ID
 * @param {string} id 
 * @returns {object|null}
 */
export function getPickupById(id) {
  const pickups = getAllPickups();
  return pickups.find((p) => p.id === id) || null;
}

/**
 * Create a new pickup request and sync to Supabase
 * @param {object} formData 
 * @returns {object} The created pickup object
 */
export function createPickup(formData) {
  const pickups = getAllPickups();
  
  const randomSuffix = Math.floor(100 + Math.random() * 900);
  const newId = `ECL-PK-2026-${randomSuffix}`;

  const newPickup = {
    id: newId,
    itemName: (formData.itemName || "").trim(),
    category: formData.category,
    brandModel: formData.brandModel ? formData.brandModel.trim() : "Unspecified Model",
    condition: formData.condition,
    quantity: Number(formData.quantity) || 1,
    estimatedWeight: formData.estimatedWeight ? `${formData.estimatedWeight} kg` : "Not specified",
    fullName: (formData.fullName || "").trim(),
    phone: (formData.phone || "").trim(),
    email: (formData.email || "").trim(),
    address: (formData.address || "").trim(),
    city: (formData.city || "").trim(),
    pincode: (formData.pincode || "").trim(),
    preferredDate: formData.preferredDate,
    timeSlot: formData.timeSlot,
    instructions: formData.instructions ? formData.instructions.trim() : "None provided",
    status: "Requested",
    createdAt: new Date().toISOString(),
    recyclerName: "Pending Recycler Assignment",
    recyclerId: null,
    canCancel: true,
    certificateId: null,
    notes: "Pickup request recorded in system."
  };

  // Immediate local update so UI is instantly responsive
  const updated = [newPickup, ...pickups];
  setItem(STORAGE_KEYS.PICKUPS, updated);

  // Sync to Supabase in background (async without blocking sync callers)
  (async () => {
    try {
      const { data } = await supabase.auth.getUser();
      await supabase.from("pickups").insert({
        id: newPickup.id,
        user_id: data?.user?.id || null,
        item_name: newPickup.itemName,
        category: newPickup.category,
        brand_model: newPickup.brandModel,
        condition: newPickup.condition,
        quantity: newPickup.quantity,
        estimated_weight: newPickup.estimatedWeight,
        full_name: newPickup.fullName,
        phone: newPickup.phone,
        email: newPickup.email,
        address: newPickup.address,
        city: newPickup.city,
        pincode: newPickup.pincode,
        preferred_date: newPickup.preferredDate,
        time_slot: newPickup.timeSlot,
        instructions: newPickup.instructions,
        status: newPickup.status,
        recycler_name: newPickup.recyclerName,
        can_cancel: true,
        notes: newPickup.notes
      });
    } catch (err) {
      // Non-blocking catch
    }
  })();

  return newPickup;
}

/**
 * Cancel a pickup request and sync with Supabase
 * @param {string} id 
 * @returns {boolean}
 */
export function cancelPickup(id) {
  const pickups = getAllPickups();
  const index = pickups.findIndex((p) => p.id === id);

  if (index === -1) return false;

  const currentStatus = pickups[index].status;
  if (currentStatus !== "Requested" && currentStatus !== "Scheduled") {
    return false;
  }

  pickups[index].status = "Cancelled";
  pickups[index].canCancel = false;
  pickups[index].notes = "Cancelled by user via EcoLoop portal.";

  setItem(STORAGE_KEYS.PICKUPS, pickups);

  (async () => {
    try {
      await supabase
        .from("pickups")
        .update({ status: "Cancelled", can_cancel: false, notes: pickups[index].notes })
        .eq("id", id);
    } catch (err) {
      // Non-blocking catch
    }
  })();

  return true;
}

/**
 * Update pickup status (used by Recycler / Admin dashboards)
 */
export function updatePickupStatus(id, newStatus, extraDetails = {}) {
  const pickups = getAllPickups();
  const index = pickups.findIndex((p) => p.id === id);

  if (index === -1) return null;

  pickups[index].status = newStatus;
  if (extraDetails.recyclerName) {
    pickups[index].recyclerName = extraDetails.recyclerName;
  }
  if (extraDetails.notes) {
    pickups[index].notes = extraDetails.notes;
  }
  if (extraDetails.certificateId) {
    pickups[index].certificateId = extraDetails.certificateId;
  }
  if (newStatus === "Collected" || newStatus === "Verified" || newStatus === "Cancelled") {
    pickups[index].canCancel = false;
  }

  setItem(STORAGE_KEYS.PICKUPS, pickups);

  (async () => {
    try {
      const updatePayload = {
        status: newStatus,
        can_cancel: pickups[index].canCancel,
        updated_at: new Date().toISOString()
      };
      if (extraDetails.recyclerName) updatePayload.recycler_name = extraDetails.recyclerName;
      if (extraDetails.notes) updatePayload.notes = extraDetails.notes;
      if (extraDetails.certificateId) updatePayload.certificate_id = extraDetails.certificateId;

      await supabase.from("pickups").update(updatePayload).eq("id", id);
    } catch (err) {
      // Non-blocking catch
    }
  })();

  return pickups[index];
}

/**
 * Reset pickups back to original sample data
 */
export function resetPickups() {
  setItem(STORAGE_KEYS.PICKUPS, SAMPLE_PICKUPS);
  return SAMPLE_PICKUPS;
}
