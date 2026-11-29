/**
 * Input Validation Utilities for EcoLoop Forms
 */

/**
 * Validates 10-digit Indian mobile number
 * Accepts formats like: "9876543210", "+91 9876543210", "98765 43210"
 * @param {string} phone 
 * @returns {boolean}
 */
export function isValidIndianPhone(phone) {
  if (!phone) return false;
  const cleaned = phone.replace(/[\s\-\(\)\+]/g, "").replace(/^91/, "");
  return /^[6-9]\d{9}$/.test(cleaned);
}

/**
 * Validates 6-digit Indian PIN code
 * @param {string} pincode 
 * @returns {boolean}
 */
export function isValidPincode(pincode) {
  if (!pincode) return false;
  return /^[1-9][0-9]{5}$/.test(pincode.trim());
}

/**
 * Validates email format
 * @param {string} email 
 * @returns {boolean}
 */
export function isValidEmail(email) {
  if (!email) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Validates that a date string (YYYY-MM-DD) is not in the past
 * @param {string} dateString 
 * @returns {boolean}
 */
export function isNotPastDate(dateString) {
  if (!dateString) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let selectedDate;
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    const [year, month, day] = dateString.split("-").map(Number);
    selectedDate = new Date(year, month - 1, day);
  } else {
    selectedDate = new Date(dateString);
    selectedDate.setHours(0, 0, 0, 0);
  }

  if (isNaN(selectedDate.getTime())) return false;
  return selectedDate >= today;
}

/**
 * Validates Pickup Form fields
 * @param {object} formData 
 * @returns {{ isValid: boolean, errors: object }}
 */
export function validatePickupForm(formData) {
  const errors = {};

  if (!formData.itemName || !formData.itemName.trim()) {
    errors.itemName = "Device or item name is required.";
  }

  if (!formData.category || !formData.category.trim()) {
    errors.category = "Please select a device category.";
  }

  if (!formData.condition || !formData.condition.trim()) {
    errors.condition = "Please describe the approximate device condition.";
  }

  if (!formData.quantity || Number(formData.quantity) < 1) {
    errors.quantity = "Quantity must be at least 1.";
  }

  if (!formData.fullName || formData.fullName.trim().length < 2) {
    errors.fullName = "Full name is required (min 2 characters).";
  }

  if (!formData.phone || !isValidIndianPhone(formData.phone)) {
    errors.phone = "Enter a valid 10-digit Indian mobile number (starts with 6-9).";
  }

  if (!formData.email || !isValidEmail(formData.email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!formData.address || formData.address.trim().length < 5) {
    errors.address = "Pickup address is required (min 5 characters).";
  }

  if (!formData.city || !formData.city.trim()) {
    errors.city = "City is required.";
  }

  if (!formData.pincode || !isValidPincode(formData.pincode)) {
    errors.pincode = "Enter a valid 6-digit Indian PIN code.";
  }

  if (!formData.preferredDate) {
    errors.preferredDate = "Please choose a pickup date.";
  } else if (!isNotPastDate(formData.preferredDate)) {
    errors.preferredDate = "Pickup date cannot be in the past.";
  }

  if (!formData.timeSlot) {
    errors.timeSlot = "Please choose a preferred time slot.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

