
import dotenv from "dotenv";
dotenv.config({ path: new URL("./.env", import.meta.url) });

import http from "node:http";
import nodemailer from "nodemailer";
import { createClient } from "@supabase/supabase-js";
import { GoogleGenAI, Type } from "@google/genai";

import {
  escapeHtml,
  filterEnabledAdminEmails,
  isAllowedOrigin
} from "./notification-helpers.mjs";

// --------------------------------------------------
// Environment configuration
// --------------------------------------------------

const required = [
  "SUPABASE_URL",
  "SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "GMAIL_SMTP_USER",
  "GMAIL_APP_PASSWORD"
];

for (const name of required) {
  if (!process.env[name]) {
    throw new Error(`Missing required server environment variable: ${name}`);
  }
}

const supabaseUrl = process.env.SUPABASE_URL.replace(/\/+$/, "");

const anonKey = process.env.SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const port = Number(process.env.PORT || 8787);

const allowedOrigins = new Set(
  (process.env.APP_ORIGINS || "")
    .split(",")
    .map(value => value.trim())
    .filter(Boolean)
);

// --------------------------------------------------
// Supabase clients
// --------------------------------------------------

const authClient = createClient(supabaseUrl, anonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false
  }
});

const adminClient = createClient(supabaseUrl, serviceKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false
  }
});

// --------------------------------------------------
// Gmail SMTP
// --------------------------------------------------

const transporter = nodemailer.createTransport({
  host: process.env.GMAIL_SMTP_HOST || "smtp.gmail.com",
  port: Number(process.env.GMAIL_SMTP_PORT || 587),
  secure: (process.env.GMAIL_SMTP_SECURE || "false") === "true",
  auth: {
    user: process.env.GMAIL_SMTP_USER,
    pass: process.env.GMAIL_APP_PASSWORD.replace(/\s/g, "")
  }
});

const sender =
  process.env.GMAIL_FROM || process.env.GMAIL_SMTP_USER;

const loginThrottle = new Map();



// --------------------------------------------------
// Response helpers
// --------------------------------------------------

function sendJson(response, status, payload) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });

  response.end(JSON.stringify(payload));
}

async function readJson(request) {
  let raw = "";

  for await (const chunk of request) {
    raw += chunk;

    if (raw.length > 16384) {
      throw new Error("Request body too large.");
    }
  }

  return raw ? JSON.parse(raw) : {};
}

// --------------------------------------------------
// Authentication and profile lookup
// --------------------------------------------------

async function authenticatedUser(request) {
  const authorization = request.headers.authorization || "";

  const token = authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : "";

  if (!token) {
    return { error: "Authentication required." };
  }

  // Verify the Supabase access token.
  const { data, error } = await authClient.auth.getUser(token);

  if (error || !data.user) {
    console.error("AUTHENTICATION ERROR:", error?.message);

    return {
      error: "Invalid or expired session."
    };
  }

  // Use the authenticated user's own session to read their profile.
  // This follows the existing profiles SELECT policy:
  // auth.uid() = id

  const userClient = createClient(supabaseUrl, anonKey, {
    global: {
      headers: {
        Authorization: `Bearer ${token}`
      }
    },
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });

  const { data: profile, error: profileError } =
    await userClient
      .from("profiles")
      .select("id,email,full_name,role")
      .eq("id", data.user.id)
      .maybeSingle();

  if (profileError || !profile) {
    console.error("PROFILE LOOKUP ERROR:", {
      message: profileError?.message,
      code: profileError?.code,
      details: profileError?.details,
      hint: profileError?.hint,
      userId: data.user.id
    });

    return {
      error: "Account profile unavailable."
    };
  }

  return {
    user: {
      ...data.user,
      profile
    }
  };
}

// --------------------------------------------------
// Admin notification preferences
// --------------------------------------------------

async function getEnabledAdminEmails() {
  const [
    { data: admins, error: adminsError },
    { data: preferences, error: preferencesError }
  ] = await Promise.all([
    adminClient
      .from("profiles")
      .select("id,email")
      .eq("role", "Admin"),

    adminClient
      .from("admin_notification_preferences")
      .select("admin_id,login_notifications_enabled")
  ]);

  if (adminsError || preferencesError) {
    console.error("ADMIN SETTINGS ERROR:", {
      adminsError: adminsError?.message,
      preferencesError: preferencesError?.message
    });

    throw new Error("Could not load admin notification settings.");
  }

  return filterEnabledAdminEmails(
    admins || [],
    preferences || []
  );
}

// --------------------------------------------------
// Email sender
// --------------------------------------------------

async function sendMail({ to, subject, text, html }) {
  const result = await transporter.sendMail({
    from: sender,
    to,
    subject,
    text,
    html
  });

  console.log("EMAIL SENT:", {
    messageId: result.messageId,
    accepted: result.accepted
  });

  return result;
}

// --------------------------------------------------
// Login notification
// --------------------------------------------------

async function sendLoginNotification(user) {
  if (
    !user.profile.email ||
    user.profile.email.toLowerCase() !== user.email.toLowerCase()
  ) {
    throw new Error("Account email mismatch.");
  }

  const lastSent = loginThrottle.get(user.id) || 0;

  if (Date.now() - lastSent < 60000) {
    return {
      status: 429,
      body: { error: "Login notification recently sent." }
    };
  }

  const safeName = escapeHtml(
    user.profile.full_name || user.email
  );

  const timestamp = new Date().toISOString();

  const tasks = [
    sendMail({
      to: user.email,
      subject: "EcoLoop sign-in notification",
      text: `A new EcoLoop sign-in was recorded for your account at ${timestamp}.`,
      html: `
        <p>Hello ${safeName},</p>
        <p>A new EcoLoop sign-in was recorded for your account.</p>
        <p>If this wasn't you, reset your password and contact an administrator.</p>
      `
    })
  ];

  if (user.profile.role !== "Admin") {
    const adminEmails = await getEnabledAdminEmails();

    if (adminEmails.length) {
      tasks.push(
        sendMail({
          to: adminEmails,
          subject: "EcoLoop user sign-in",
          text: `${user.email} signed in to EcoLoop at ${timestamp}.`,
          html: `
            <p>${safeName} (${escapeHtml(user.email)})
            signed in to EcoLoop.</p>
          `
        })
      );
    }
  } else {
    const adminEmails = await getEnabledAdminEmails();

    const recipients = adminEmails.filter(
      email =>
        email.toLowerCase() !== user.email.toLowerCase()
    );

    if (recipients.length) {
      tasks.push(
        sendMail({
          to: recipients,
          subject: "EcoLoop admin sign-in",
          text: `${user.email} signed in to EcoLoop at ${timestamp}.`,
          html: `
            <p>An Admin account signed in:
            ${escapeHtml(user.email)}.</p>
          `
        })
      );
    }
  }

  const results = await Promise.allSettled(tasks);

  const failures = results.filter(
    result => result.status === "rejected"
  );

  if (failures.length) {
    failures.forEach(result => {
      console.error("EMAIL DELIVERY ERROR:", result.reason?.message);
    });

    throw new Error("One or more notification emails failed.");
  }

  loginThrottle.set(user.id, Date.now());

  return {
    status: 200,
    body: { ok: true }
  };
}

// --------------------------------------------------
// Recycler approval notification
// --------------------------------------------------

async function sendRecyclerReviewNotification(user, payload) {
  if (user.profile.role !== "Admin") {
    return {
      status: 403,
      body: { error: "Admin access required." }
    };
  }

  if (typeof payload.userId !== "string") {
    return {
      status: 400,
      body: { error: "Application userId is required." }
    };
  }

  const [
    { data: application, error: applicationError },
    { data: profile, error: profileError }
  ] = await Promise.all([
    adminClient
      .from("recycler_applications")
      .select("user_id,facility_name,status")
      .eq("user_id", payload.userId)
      .maybeSingle(),

    adminClient
      .from("profiles")
      .select("email,full_name")
      .eq("id", payload.userId)
      .maybeSingle()
  ]);

  if (
    applicationError ||
    profileError ||
    !application ||
    !profile
  ) {
    console.error("RECYCLER LOOKUP ERROR:", {
      applicationError: applicationError?.message,
      profileError: profileError?.message
    });

    return {
      status: 404,
      body: { error: "Recycler application not found." }
    };
  }

  if (!["Approved", "Rejected"].includes(application.status)) {
    return {
      status: 409,
      body: { error: "Application has not been reviewed." }
    };
  }

  const status = application.status.toLowerCase();

  const facility = escapeHtml(application.facility_name);

  const name = escapeHtml(
    profile.full_name || profile.email
  );

  await sendMail({
    to: profile.email,
    subject: `EcoLoop Recycler request ${status}`,
    text: `Hello ${profile.full_name || profile.email}, your Recycler access request for ${application.facility_name} was ${status}.`,
    html: `
      <p>Hello ${name},</p>
      <p>Your Recycler access request for
      <strong>${facility}</strong> was
      <strong>${status}</strong>.</p>
    `
  });

  return {
    status: 200,
    body: { ok: true }
  };
}

// --------------------------------------------------
// HTTP routes
// --------------------------------------------------

async function route(request, response) {
  const origin = request.headers.origin;

  if (origin) {
    if (!isAllowedOrigin(origin, allowedOrigins)) {
      return sendJson(response, 403, {
        error: "Origin not allowed."
      });
    }

    response.setHeader(
      "Access-Control-Allow-Origin",
      origin
    );

    response.setHeader("Vary", "Origin");

    response.setHeader(
      "Access-Control-Allow-Headers",
      "authorization, content-type"
    );

    response.setHeader(
      "Access-Control-Allow-Methods",
      "POST, GET, OPTIONS"
    );
  }

  if (request.method === "OPTIONS") {
    response.writeHead(204);
    return response.end();
  }

  const url = new URL(request.url, "http://localhost");

  if (
    request.method === "GET" &&
    url.pathname === "/health"
  ) {
    return sendJson(response, 200, {
      ok: true,
      service: "EcoLoop notification server"
    });
  }

  if (request.method !== "POST") {
    return sendJson(response, 404, {
      error: "Not found."
    });
  }

  let payload;

  try {
    payload = await readJson(request);
  } catch {
    return sendJson(response, 400, {
      error: "Invalid request body."
    });
  }

  const session = await authenticatedUser(request);

  if (!session.user) {
    return sendJson(response, 401, {
      error: session.error
    });
  }

  try {
    if (url.pathname === "/notifications/login") {
      const result = await sendLoginNotification(
        session.user
      );

      return sendJson(
        response,
        result.status,
        result.body
      );
    }

    if (url.pathname === "/notifications/recycler-review") {
      const result = await sendRecyclerReviewNotification(
        session.user,
        payload
      );

      return sendJson(
        response,
        result.status,
        result.body
      );
    }

    return sendJson(response, 404, {
      error: "Not found."
    });

  } catch (error) {
    console.error("NOTIFICATION ERROR:", error.message);

    return sendJson(response, 502, {
      error: "Notification delivery failed."
    });
  }
}

// --------------------------------------------------
// Server startup
// --------------------------------------------------

const server = http.createServer((request, response) => {
  route(request, response).catch(error => {
    console.error("SERVER ERROR:", error.message);

    if (!response.headersSent) {
      sendJson(response, 500, {
        error: "Internal notification server error."
      });
    } else {
      response.end();
    }
  });
});

server.listen(port, () => {
  console.log(
    `EcoLoop notification server listening on ${port}`
  );

  transporter.verify()
    .then(() => {
      console.log("GMAIL SMTP CONNECTION SUCCESSFUL");
    })
    .catch(error => {
      console.error(
        "GMAIL SMTP CONNECTION FAILED:",
        error.message
      );
    });
});
