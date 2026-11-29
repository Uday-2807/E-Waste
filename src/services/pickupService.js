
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
  const cached = getAllPickups().filter(
    (pickup) => pickup.id !== created.id
  );

  updateLocalCache([created, ...cached]);

  return created;
}

/**
 * Cancel only a pickup that is still Requested or Scheduled.
 * Ownership must be enforced by Supabase RLS.
 */
export async function cancelPickup(id) {
  const user = await requireUser();

  const { data, error } = await supabase
    .from("pickups")
    .update({
      status: "Cancelled",
      can_cancel: false,
      notes: "Cancelled by user via EcoLoop portal."
    })
    .eq("id", id)
    .eq("user_id", user.id)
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
  const cached = getAllPickups().map((pickup) =>
    pickup.id === id ? updated : pickup
  );

  updateLocalCache(cached);

  return updated;
}

/**
 * Update pickup status.
 *
 * When a Recycler first dispatches an unassigned pickup,
 * automatically assign that pickup to the logged-in Recycler.
 *
 * Later transitions are restricted to that assigned Recycler.
 * Admins retain their authorized management capability.
 *
 * Supabase RLS must also enforce these permissions.
 */
export async function updatePickupStatus(
  id,
  newStatus,
  extraDetails = {}
) {
  const user = await requireUser();
  const profile = await getCurrentProfile(user.id);

  const allowedTransitions = {
    Requested: "Scheduled",
    Scheduled: "Collected",
    Collected: "Verified"
  };

  if (!Object.values(allowedTransitions).includes(newStatus)) {
    throw new Error("Invalid pickup status.");
  }

  const isRecycler = profile.role === "Recycler";
  const isAdmin = profile.role === "Admin";

  if (!isRecycler && !isAdmin) {
    throw new Error(
      "Only authorized Recyclers or Admins can update pickup status."
    );
  }

  const previousStatus = Object.keys(allowedTransitions).find(
    (status) => allowedTransitions[status] === newStatus
  );

  const updatePayload = {
    status: newStatus,
    can_cancel: false,
    updated_at: new Date().toISOString()
  };

  if (extraDetails.notes) {
    updatePayload.notes = extraDetails.notes;
  }

  let query = supabase
    .from("pickups")
    .update(updatePayload)
    .eq("id", id)
    .eq("status", previousStatus);

  if (isRecycler) {
    const recyclerName =
      profile.organization ||
      profile.full_name ||
      "Authorized Recycler";

    // First dispatch: claim an unassigned pickup.
    if (previousStatus === "Requested") {
      updatePayload.recycler_id = user.id;
      updatePayload.recycler_name = recyclerName;

      query = supabase
        .from("pickups")
        .update(updatePayload)
        .eq("id", id)
        .eq("status", "Requested")
        .or(
          `recycler_id.is.null,recycler_id.eq.${user.id}`
        );
    } else {
      // Subsequent actions: only the assigned Recycler
      // can collect and verify this pickup.
      query = query.eq("recycler_id", user.id);
    }
  }

  const { data, error } = await query
    .select("*")
    .maybeSingle();

  if (error) throw error;

  if (!data) {
    throw new Error(
      "Pickup status was not updated. It may already be assigned to another Recycler, its status may have changed, or Supabase permissions may have blocked the operation."
    );
  }

  const updated = mapPickup(data);

  const cached = getAllPickups().map((pickup) =>
    pickup.id === id ? updated : pickup
  );

  updateLocalCache(cached);

  return updated;
}
