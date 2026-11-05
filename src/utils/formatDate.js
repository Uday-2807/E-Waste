/**
 * Date Formatting Utility for EcoLoop
 */

/**
 * Formats ISO date or string into a clean readable date: "24 Oct 2026"
 * @param {string|Date} dateInput 
 * @param {boolean} includeTime 
 * @returns {string}
 */
export function formatDate(dateInput, includeTime = false) {
  if (!dateInput) return "N/A";
  
  try {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return String(dateInput);

    const options = {
      day: "numeric",
      month: "short",
      year: "numeric"
    };

    if (includeTime) {
      options.hour = "2-digit";
      options.minute = "2-digit";
    }

    return new Intl.DateTimeFormat("en-IN", options).format(d);
  } catch {
    return String(dateInput);
  }
}

/**
 * Returns today's date formatted as YYYY-MM-DD for HTML5 date inputs min attribute
 * @param {number} daysOffset - Days to add from today
 * @returns {string}
 */
export function getMinDateString(daysOffset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

