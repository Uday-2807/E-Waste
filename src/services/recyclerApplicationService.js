

import { supabase } from "../lib/supabaseClient.js";
import { notifyRecyclerReview } from "./notificationService.js";

function requireSupabase() {
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }
}

export async function fetchRecyclerApplications() {
  requireSupabase();

  const { data: applications, error } = await supabase
    .from("recycler_applications")
    .select("user_id, facility_name, status, submitted_at, reviewed_at")
    .order("submitted_at", { ascending: false });

  if (error) {
    throw new Error(`Recycler applications: ${error.message}`);
  }

  if (!applications?.length) return [];

  const userIds = applications.map((application) => application.user_id);

  // Fetch profiles separately. This avoids relying on an implicit
  // PostgREST relationship between recycler_applications and profiles.
  const { data: profiles, error: profileError } = await supabase
    .from("profiles")
    .select("id, email, full_name")
    .in("id", userIds);

  if (profileError) {
    throw new Error(`Applicant profile lookup failed: ${profileError.message}`);
  }

  const profileMap = new Map(
    (profiles || []).map((profile) => [profile.id, profile])
  );

  return applications.map((application) => {
    const profile = profileMap.get(application.user_id);

    return {
      ...application,
      profile: profile
        ? {
            id: profile.id,
            full_name: profile.full_name || "Name not provided",
            email: profile.email || "Email not provided"
          }
        : {
            id: application.user_id,
            full_name: "Profile unavailable",
            email: "Email unavailable"
          }
    };
  });
}

export async function reviewRecyclerApplication(userId, approved) {
  requireSupabase();

  if (!userId) {
    throw new Error("Recycler user ID is required.");
  }

  if (typeof approved !== "boolean") {
    throw new Error("Approval decision must be true or false.");
  }

  const { error } = await supabase.rpc("review_recycler_application", {
    p_user_id: userId,
    p_approved: approved
  });

  if (error) {
    throw new Error(`Recycler review failed: ${error.message}`);
  }

  // Database decision is authoritative. Email delivery can be retried.
  try {
    await notifyRecyclerReview(userId);
    return { notificationError: null };
  } catch (error) {
    return { notificationError: error.message };
  }
}

export async function fetchAdminLoginPreference(adminId) {
  requireSupabase();

  if (!adminId) {
    throw new Error("Admin ID is required.");
  }

  const { data, error } = await supabase
    .from("admin_notification_preferences")
    .select("login_notifications_enabled")
    .eq("admin_id", adminId)
    .maybeSingle();

  if (error) {
    throw new Error(`Notification preference lookup failed: ${error.message}`);
  }

  return data?.login_notifications_enabled ?? true;
}

export async function saveAdminLoginPreference(adminId, enabled) {
  requireSupabase();

  if (!adminId) {
    throw new Error("Admin ID is required.");
  }

  const { error } = await supabase
    .from("admin_notification_preferences")
    .upsert(
      {
        admin_id: adminId,
        login_notifications_enabled: enabled,
        updated_at: new Date().toISOString()
      },
      { onConflict: "admin_id" }
    );

  if (error) {
    throw new Error(`Saving notification preference failed: ${error.message}`);
  }
}
