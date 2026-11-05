/**
 * Pickup Request Service for EcoLoop
 * Coordinates storage, validation, and status lifecycle for e-waste collections
 */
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
 * Find a specific pickup by its unique ID
 * @param {string} id 
 * @returns {object|null}
 */
export function getPickupById(id) {
  const pickups = getAllPickups();
  return pickups.find((p) => p.id === id) || null;
}

/**
 * Create a new demo pickup request
 * @param {object} formData 
 * @returns {object} The created pickup object
 */
export function createPickup(formData) {
  const pickups = getAllPickups();
  
  // Generate a random demo pickup ID
  const randomSuffix = Math.floor(100 + Math.random() * 900);
  const newId = `ECL-PK-2026-${randomSuffix}`;

  const newPickup = {
    id: newId,
    itemName: formData.itemName.trim(),
    category: formData.category,
    brandModel: formData.brandModel ? formData.brandModel.trim() : "Unspecified Model",
    condition: formData.condition,
    quantity: Number(formData.quantity) || 1,
    estimatedWeight: formData.estimatedWeight ? `${formData.estimatedWeight} kg` : "Not specified",
    fullName: formData.fullName.trim(),
    phone: formData.phone.trim(),
    email: formData.email.trim(),
    address: formData.address.trim(),
    city: formData.city.trim(),
    pincode: formData.pincode.trim(),
    preferredDate: formData.preferredDate,
    timeSlot: formData.timeSlot,
    instructions: formData.instructions ? formData.instructions.trim() : "None provided",
    status: "Requested",
    createdAt: new Date().toISOString(),
    recyclerName: "Pending Recycler Assignment",
    recyclerId: null,
    canCancel: true,
    certificateId: null,
    notes: "Pickup request recorded in local demo storage."
  };

  const updated = [newPickup, ...pickups];
  setItem(STORAGE_KEYS.PICKUPS, updated);
  return newPickup;
}

/**
 * Cancel a demo pickup request
 * @param {string} id 
 * @returns {boolean}
 */
export function cancelPickup(id) {
  const pickups = getAllPickups();
  const index = pickups.findIndex((p) => p.id === id);

  if (index === -1) return false;

  // Only allow cancellation if status is Requested or Scheduled
  const currentStatus = pickups[index].status;
  if (currentStatus !== "Requested" && currentStatus !== "Scheduled") {
    return false;
  }

  pickups[index].status = "Cancelled";
  pickups[index].canCancel = false;
  pickups[index].notes = "Cancelled by user via EcoLoop portal.";

  setItem(STORAGE_KEYS.PICKUPS, pickups);
  return true;
}

/**
 * Update pickup status (used by Recycler / Admin dashboards)
 * @param {string} id 
 * @param {string} newStatus 
 * @param {object} extraDetails 
 * @returns {object|null}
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
  return pickups[index];
}

/**
 * Reset pickups back to original sample data
 */
export function resetPickups() {
  setItem(STORAGE_KEYS.PICKUPS, SAMPLE_PICKUPS);
  return SAMPLE_PICKUPS;
}

