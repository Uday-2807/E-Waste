export function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

// Missing preference rows default to enabled, preserving notifications for existing admins.
export function filterEnabledAdminEmails(admins, preferences) {
  const preferenceById = new Map(preferences.map((row) => [row.admin_id, row.login_notifications_enabled]));
  return [...new Set(admins
    .filter((admin) => admin.email && preferenceById.get(admin.id) !== false)
    .map((admin) => admin.email.trim().toLowerCase())
    .filter(Boolean))];
}

export function isAllowedOrigin(origin, allowedOrigins) {
  return Boolean(origin && allowedOrigins.has(origin));
}
