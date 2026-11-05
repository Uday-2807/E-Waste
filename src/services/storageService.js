/**
 * Safe LocalStorage Service for EcoLoop
 * Includes error handling, JSON serialization, and fallback safety
 */

export const STORAGE_KEYS = {
  PICKUPS: "ecoloop_pickups",
  CART: "ecoloop_cart",
  ORDERS: "ecoloop_orders",
  COMPONENTS: "ecoloop_components",
  CERTIFICATES: "ecoloop_certificates",
  DATA_WIPE: "ecoloop_data_wipe_progress",
  AUTH_USER: "ecoloop_demo_user"
};

/**
 * Safely retrieve an item from localStorage
 * @param {string} key 
 * @param {any} defaultValue 
 * @returns {any}
 */
export function getItem(key, defaultValue = null) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return defaultValue;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`[EcoLoop Storage] Error reading key "${key}":`, err);
    return defaultValue;
  }
}

/**
 * Safely set an item in localStorage
 * @param {string} key 
 * @param {any} value 
 * @returns {boolean}
 */
export function setItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`[EcoLoop Storage] Error writing key "${key}":`, err);
    return false;
  }
}

/**
 * Safely remove an item from localStorage
 * @param {string} key 
 */
export function removeItem(key) {
  try {
    localStorage.removeItem(key);
  } catch (err) {
    console.warn(`[EcoLoop Storage] Error deleting key "${key}":`, err);
  }
}

/**
 * Clear all EcoLoop-related localStorage keys
 */
export function clearAllEcoLoopData() {
  Object.values(STORAGE_KEYS).forEach((k) => removeItem(k));
}

