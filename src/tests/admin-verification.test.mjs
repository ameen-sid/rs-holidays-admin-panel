/**
 * RS Holidays — Admin Panel Automated Verification Test Suite
 * Uses Node's built-in test runner (`node --test`).
 */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

function readSrc(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

test("Security: Admin API client enforces ADMIN-only role and env-driven VITE_API_BASE_URL", () => {
  const api = readSrc("src/services/api.js");
  assert.match(api, /import\.meta\.env\.VITE_API_BASE_URL/);
  assert.match(api, /return role === "ADMIN";/);
  assert.doesNotMatch(api, /role === "ADMIN" \|\| role === "AGENT"/);
});

test("Security: ProtectedRoute validates live session via /admin/me on startup", () => {
  const app = readSrc("src/App.jsx");
  assert.match(app, /authApi\.getAdminProfile\(\)/);
  assert.match(app, /role \|\| ""\)\.toUpperCase\(\) === "ADMIN"/);
});

test("Security: BlogsView sanitizes HTML preview before dangerouslySetInnerHTML", () => {
  const blogs = readSrc("src/components/BlogsView.jsx");
  assert.match(blogs, /<\(script\|style\|iframe/);
  assert.match(blogs, /javascript\|vbscript/);
});

test("Integration: Admin UsersView loads booking history via usersApi.getById", () => {
  const users = readSrc("src/components/UsersView.jsx");
  assert.match(users, /usersApi[\s\S]*?\.getById/);
  assert.match(users, /Customer Booking History/);
});

test("Integration: Admin CustomerBookingsView supports assignDeparture & CSV export", () => {
  const cb = readSrc("src/components/CustomerBookingsView.jsx");
  assert.match(cb, /customerBookingsApi\.assignDeparture/);
  assert.match(cb, /Export CSV/);
});

test("Integration: Admin BookingsView makes bookedSeats read-only and loads Passenger Manifest", () => {
  const bookings = readSrc("src/components/BookingsView.jsx");
  assert.match(bookings, /bookingsApi[\s\S]*?\.getManifest/);
  assert.match(bookings, /readOnly/);
});

test("Integration: Admin EnquiriesView supports agent assignment and audit history", () => {
  const enq = readSrc("src/components/EnquiriesView.jsx");
  assert.match(enq, /enquiriesApi\.assign/);
  assert.match(enq, /enquiriesApi\.update/);
  assert.match(enq, /Assignment & Activity History/);
});

test("Dependencies: Typosquat 'boostrap' removed from package.json", () => {
  const pkg = JSON.parse(readSrc("package.json"));
  assert.equal(pkg.dependencies.boostrap, undefined);
  assert.ok(pkg.dependencies.bootstrap);
});
