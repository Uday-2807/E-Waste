
import { supabase } from "../lib/supabaseClient.js";
import { getItem, setItem, STORAGE_KEYS } from "./storageService.js";

const mapPickup = (p) => ({
  id: p.id,
  userId: p.user_id,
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
    throw new Error(
      "Supabase is not configured. Check your environment variables."
    );
  }
}

async function requireUser() {
  requireSupabase();

  const { data, error } = await supabase.auth.getUser();

  if (error) throw error;

  if (!data?.user) {
    throw new Error("Please log in to continue.");
  }

  return data.user;
}

async function getCurrentProfile(userId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, role, full_name, organization")
    .eq("id", userId)
    .single();

  if (error) throw error;
  if (!data) throw new Error("User profile not found.");

  return data;
}

function updateLocalCache(pickups) {
  setItem(STORAGE_KEYS.PICKUPS, pickups);
}

function updateCachedPickup(updated) {
  const cached = getAllPickups().map((pickup) =>
    pickup.id === updated.id ? updated : pickup
  );

  updateLocalCache(
    cached.some((pickup) => pickup.id === updated.id)
      ? cached
      : [updated, ...cached]
  );
}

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

export function getAllPickups() {
  return getItem(STORAGE_KEYS.PICKUPS, []);
}

export function getPickupById(id) {
  return getAllPickups().find((pickup) => pickup.id === id) || null;
}

/**
 * Create a pickup owned by the authenticated customer.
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
  updateCachedPickup(created);

  return created;
}

/**
 * Customer cancellation through the protected database function.
 */
export async function cancelPickup(id) {
  await requireUser();

  const { data, error } = await supabase.rpc("cancel_pickup", {
    p_pickup_id: id
  });

  if (error) throw error;
  if (!data) throw new Error("Pickup cancellation returned no record.");

  const updated = mapPickup(data);
  updateCachedPickup(updated);

  return updated;
}

/**
 * Claim an unassigned pickup or advance an already assigned pickup.
 * All authorization and transition checks happen in PostgreSQL.
 */
export async function updatePickupStatus(
  id,
  newStatus,
  extraDetails = {}
) {
  const user = await requireUser();
  const profile = await getCurrentProfile(user.id);

  if (!["Recycler", "Admin"].includes(profile.role)) {
    throw new Error(
      "Only authorized Recyclers or Admins can update pickup status."
    );
  }

  let data;
  let error;

  if (newStatus === "Scheduled") {
    if (profile.role !== "Recycler") {
      throw new Error(
        "Only an approved Recycler can claim an unassigned pickup."
      );
    }

    ({ data, error } = await supabase.rpc("claim_pickup", {
      p_pickup_id: id
    }));
  } else if (["Collected", "Verified"].includes(newStatus)) {
    ({ data, error } = await supabase.rpc("update_pickup_status", {
      p_pickup_id: id,
      p_new_status: newStatus,
      p_notes: extraDetails.notes || null
    }));
  } else {
    throw new Error("Invalid pickup status transition.");
  }

  if (error) throw error;
  if (!data) throw new Error("Pickup update returned no record.");

  const updated = mapPickup(data);
  updateCachedPickup(updated);

  return updated;
}
