
import { supabase } from "../lib/supabaseClient.js";
import { getItem, setItem, STORAGE_KEYS } from "./storageService.js";

const mapPickup = (p) => ({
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
});

function requireSupabase() {
  if (!supabase) {
    throw new Error("Supabase is not configured. Check your environment variables.");
  }
}

async function requireUser() {
  requireSupabase();

  const { data, error } = await supabase.auth.getUser();

  if (error) throw error;
  if (!data?.user) throw new Error("Please log in to continue.");

  return data.user;
}

function updateLocalCache(pickups) {
  setItem(STORAGE_KEYS.PICKUPS, pickups);
}

/**
 * Fetch records allowed by the current user's Supabase RLS policies.
 */
export async function fetchPickupsAsync() {
  requireSupabase();

  const { data, error } = await supabase
    .from("pickups")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  const mapped = (data || []).map(mapPickup);
  updateLocalCache(mapped);

  return mapped;
}

/**
 * Retained for existing synchronous read-only callers.
 * Do not use this as the source of truth for new operations.
 */
export function getAllPickups() {
  return getItem(STORAGE_KEYS.PICKUPS, []);
}

export function getPickupById(id) {
  return getAllPickups().find((pickup) => pickup.id === id) || null;
}

/**
 * Create a pickup and wait for Supabase confirmation.
 */
export async function createPickup(formData) {
  const user = await requireUser();

  const newPickup = {
    id: `ECL-PK-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    user_id: user.id,
    item_name: (formData.itemName || "").trim(),
    category: formData.category,
    brand_model: formData.brandModel?.trim() || "Unspecified Model",
    condition: formData.condition,
    quantity: Number(formData.quantity) || 1,
    estimated_weight: formData.estimatedWeight
      ? `${formData.estimatedWeight} kg`
      : "Not specified",
    full_name: (formData.fullName || "").trim(),
    phone: (formData.phone || "").trim(),
    email: (formData.email || "").trim(),
    address: (formData.address || "").trim(),
    city: (formData.city || "").trim(),
    pincode: (formData.pincode || "").trim(),
    preferred_date: formData.preferredDate,
    time_slot: formData.timeSlot,
    instructions: formData.instructions?.trim() || "None provided",
    status: "Requested",
    recycler_name: "Pending Recycler Assignment",
    can_cancel: true,
    notes: "Pickup request recorded."
  };

  const { data, error } = await supabase
    .from("pickups")
    .insert(newPickup)
    .select("*")
    .single();

  if (error) throw error;

  const created = mapPickup(data);
  const cached = getAllPickups().filter((p) => p.id !== created.id);
  updateLocalCache([created, ...cached]);

  return created;
}

/**
 * Cancel only a pickup that is still Requested or Scheduled.
 * Supabase RLS must enforce ownership.
 */
export async function cancelPickup(id) {
  await requireUser();

  const { data, error } = await supabase
    .from("pickups")
    .update({
      status: "Cancelled",
      can_cancel: false,
      notes: "Cancelled by user via EcoLoop portal."
    })
    .eq("id", id)
    .in("status", ["Requested", "Scheduled"])
    .select("*")
    .maybeSingle();

  if (error) throw error;
  if (!data) {
    throw new Error(
      "Pickup could not be cancelled. It may already be processed or you may not own this request."
    );
  }

  const updated = mapPickup(data);
  const cached = getAllPickups().map((p) =>
    p.id === id ? updated : p
  );
  updateLocalCache(cached);

  return updated;
}

/**
 * Update pickup status. Recycler/Admin permissions must be enforced by RLS.
 */
export async function updatePickupStatus(id, newStatus, extraDetails = {}) {
  await requireUser();

  const allowedTransitions = {
    Requested: "Scheduled",
    Scheduled: "Collected",
    Collected: "Verified"
  };

  if (!Object.values(allowedTransitions).includes(newStatus)) {
    throw new Error("Invalid pickup status.");
  }

  const updatePayload = {
    status: newStatus,
    can_cancel: false,
    updated_at: new Date().toISOString()
  };

  if (extraDetails.recyclerName) {
    updatePayload.recycler_name = extraDetails.recyclerName;
  }
  if (extraDetails.notes) {
    updatePayload.notes = extraDetails.notes;
  }
  if (extraDetails.certificateId) {
    updatePayload.certificate_id = extraDetails.certificateId;
  }

  const { data, error } = await supabase
    .from("pickups")
    .update(updatePayload)
    .eq("id", id)
    .eq("status", Object.keys(allowedTransitions).find(
      (status) => allowedTransitions[status] === newStatus
    ))
    .select("*")
    .maybeSingle();

  if (error) throw error;
  if (!data) {
    throw new Error("Pickup status was not updated. Check permissions and current status.");
  }

  const updated = mapPickup(data);
  const cached = getAllPickups().map((p) =>
    p.id === id ? updated : p
  );
  updateLocalCache(cached);

  return updated;
}
