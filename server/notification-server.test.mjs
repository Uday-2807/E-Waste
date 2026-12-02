import test from "node:test";
import assert from "node:assert/strict";
import { escapeHtml, filterEnabledAdminEmails, isAllowedOrigin } from "./notification-helpers.mjs";

test("escapes user supplied values before email HTML insertion", () => {
  assert.equal(escapeHtml("<script>alert('x')</script>"), "&lt;script&gt;alert(&#39;x&#39;)&lt;/script&gt;");
});

test("admin alerts default on, respect explicit opt-outs, and deduplicate addresses", () => {
  const admins = [
    { id: "a", email: "ADMIN@example.com" },
    { id: "b", email: "off@example.com" },
    { id: "c", email: "admin@example.com" },
    { id: "d", email: null }
  ];
  const preferences = [{ admin_id: "b", login_notifications_enabled: false }];
  assert.deepEqual(filterEnabledAdminEmails(admins, preferences), ["admin@example.com"]);
});

test("CORS accepts only configured origins", () => {
  const origins = new Set(["https://ecoloop.example"]);
  assert.equal(isAllowedOrigin("https://ecoloop.example", origins), true);
  assert.equal(isAllowedOrigin("https://attacker.example", origins), false);
  assert.equal(isAllowedOrigin(undefined, origins), false);
});
