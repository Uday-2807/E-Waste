/**
 * Currency Formatting Utility for EcoLoop
 * Supports rupee formatting and paise conversion for financial clarity
 */

/**
 * Formats a rupee amount or paise amount into Indian Rupee format (e.g., ₹1,250)
 * @param {number} amount - Amount in rupees (or paise if isPaise=true)
 * @param {boolean} isPaise - Whether the passed amount is in paise
 * @returns {string} - Formatted currency string with ₹ symbol
 */
export function formatINR(amount, isPaise = false) {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return "₹0";
  }

  const rupeeValue = isPaise ? amount / 100 : amount;

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: rupeeValue % 1 === 0 ? 0 : 2
  }).format(rupeeValue);
}

/**
 * Converts rupees to integer paise for reliable calculation
 * @param {number} rupees 
 * @returns {number}
 */
export function toPaise(rupees) {
  return Math.round(Number(rupees) * 100);
}

/**
 * Converts paise to rupees for display
 * @param {number} paise 
 * @returns {number}
 */
export function fromPaise(paise) {
  return Number(paise) / 100;
}

