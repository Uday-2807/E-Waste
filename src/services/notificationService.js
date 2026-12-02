import { supabase } from "../lib/supabaseClient.js";

const notificationApiUrl = import.meta.env?.VITE_NOTIFICATION_API_URL?.replace(/\/$/, "");

async function postNotification(path, payload) {
  if (!notificationApiUrl || !supabase) return;
  const { data: { session } = {} } = await supabase.auth.getSession();
  if (!session?.access_token) return;
  const response = await fetch(`${notificationApiUrl}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.access_token}`
    },
    body: JSON.stringify(payload)
  });
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || "Notification email could not be sent.");
  }
}

export async function notifyLogin() {
  try {
    await postNotification("/notifications/login", {});
  } catch (error) {
    // Authentication must not fail when the optional notification service is offline.
    console.warn("Login email notification failed:", error.message);
  }
}

export async function notifyRecyclerReview(userId) {
  return postNotification("/notifications/recycler-review", { userId });
}
