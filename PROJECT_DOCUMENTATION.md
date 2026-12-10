# RS Holidays — Admin Panel Project Documentation (`rs-holidays-admin-panel`)

## 1. Project Overview

`rs-holidays-admin-panel` is the dedicated internal management web application for **RS Holidays** administrators and approved B2B agents. Built with React 19 and Vite 8, it manages tour packages, scheduled departures/fleet inventory, travel blog publishing (with image uploads), user & agent approval workflows, coupons, Customer CRM, Agent CRM, and Operations & Trips.

### Overall Ecosystem Completion Snapshot

| Project | Overall Completion | Summary |
|---|---|---|
| **Admin Panel (`rs-holidays-admin-panel`)** | **~52%** | ~82% UI scaffolding complete; ~38% backend API-integrated. Login, Packages CRUD, Departures CRUD, Blogs CRUD + Uploads, and Agent Approval are live. Dashboard & Users are hybrid; Coupons, Customer CRM, Agent CRM, and Operations are UI-complete with mock data. |
| **Backend (`rs-holidays-backend`)** | **~58%** | 5 SQL Server tables (Prisma). Auth, Admin User/Agent approval, Packages, Scheduled Departures, Blogs, Email, and local Uploads are built. Missing customer bookings, payments, coupons, and CRM/Ops APIs. |
| **Frontend (`rs-holidays-frontend`)** | **~62%** | 27 Next.js pages. Auth, Catalog/Blog reads, and embedded Agent Packages/Bookings CRUD are live; User Dashboard and checkout are mock/missing. |

---

## 2. Tech Stack, Scripts, Routing & Layout

| Layer | Technology |
|---|---|
| **Framework** | React `19.2.8` (`react`, `react-dom`) |
| **Bundler** | Vite `8.2.2` + `@vitejs/plugin-react 6.1.0` |
| **Routing** | `react-router-dom 7.18.4` |
| **Styling & Icons** | Bootstrap `5.3.8`, Bootstrap Icons `1.11.3` (CDN), Plus Jakarta Sans, 15 custom CSS files in `src/styles/` |
| **Linter** | `oxlint 1.79.0` |
| **API Client** | Native `fetch` wrapper in `src/services/api.js` (default base URL: `http://localhost:5000/api`, overrideable via `window.__API_BASE_URL__`) |

> **Minor cleanup note:** `package.json` includes a typo package `"boostrap": "^2.0.0"` alongside `"bootstrap": "^5.3.8"`, and `.env` is currently empty (0 bytes).

### NPM Scripts
- `npm run dev` — Starts Vite dev server
- `npm run build` — Production build (`vite build`)
- `npm run lint` — Runs `oxlint`
- `npm run preview` — Previews production build

### Routing (`src/App.jsx`) & Layout (`Template.jsx`)
- `/` (`PublicRoute`) → `LoginPage`
- `/admin`, `/admin/dashboard` (`ProtectedRoute`) → `DashboardPage` (`initialView="dashboard"`)
- `/admin/packages`, `/admin/add-package` → `Template` (`all-packages` / `add-package`)
- `/admin/bookings`, `/admin/add-booking`, `/admin/create-booking` → `BookingsPage` / `Template` (`all-bookings` / `add-booking`)
- `/admin/blogs`, `/admin/add-blog`, `/admin/blogs/new` → `Template` (`all-blogs` / `add-blog`)
- `/admin/coupons`, `/admin/add-coupon`, `/admin/create-coupon` → `CouponsPage` / `Template` (`all-coupons` / `add-coupon`)
- `/admin/users`, `/admin/user-logins` → `UsersPage` (`users`)
- `*` → Redirects to `/admin`

> **Routing caveat:** `Sidebar.jsx` switches views by updating `Template.jsx`'s local `currentView` state rather than calling React Router `navigate()`. There are no dedicated URL routes yet for `customer-crm-*`, `agent-crm-*`, or `ops-*`, so refreshing resets to the current route's `initialView`.

---

## 3. Admin Panel Functionalities (All Modules)

| Module / Component | Subviews / Features | Integration Status |
|---|---|---|
| **Login (`LoginPage.jsx`)** | Email/password validation, visibility toggle, verifies `ADMIN` or `AGENT` role, redirects to `/admin`. *(`rememberMe` unused; Forgot Password shows `alert()`)* | **Live API** |
| **Executive Dashboard (`DashboardView.jsx`)** | Quick shortcuts, 8 KPI cards, Upcoming Departures table, Fleet Health panel, Recent Trips table, Departure Detail modal, Inquiries & Leads feed/modal | **Hybrid** (Packages & Bookings live; Users KPI, Promos KPI, and Inquiries are mock) |
| **Tour Packages (`PackagesView.jsx`)** | Paginated table (`8/page`), server-side search, Add/Edit Package page with day-wise itinerary builder, 6 category flags, Active/Draft toggle, dynamic inclusions/exclusions *(package image hardcoded to Unsplash placeholder)* | **Live API** |
| **Bookings & Scheduled Trips (`BookingsView.jsx`)** | Manages scheduled departures (fleet inventory): 4 KPI cards, status tabs (`OPEN`, `FAST_FILLING`, `FULL`, `COMPLETED`, `CANCELLED`), weekend/last-minute/package filters, inline status selector, Details & Delete modals, Schedule/Edit Departure page | **Live API** |
| **Blog Posts (`BlogsView.jsx`)** | 4 KPI cards, status tabs (`PUBLISHED`, `DRAFT`, `ARCHIVED`), 13 category filters, Cards/Table toggle, Write/Edit page with HTML editor, SEO meta fields, cover & multi-image gallery upload, Featured toggle, Preview & Delete modals | **Live API** (with base64 fallback on upload failure) |
| **Registered Users (`UsersView.jsx`)** | Pending Travel Agent Verification Requests panel (Approve & Reject with reason modal), 5 KPI cards, filters, CSV audit export, Login History modal, Terminate Session, Reset Password, Suspend/Activate toggle | **Hybrid** (Users list & Agent Approve/Reject live; Suspend, login telemetry, and KPIs are mock) |
| **Coupons & Offers (`CouponsView.jsx`)** | 4 KPI cards, Cards/Table toggle, copy code, Active/Inactive toggle, Analytics & Delete modals, Create/Edit Coupon page with auto-code generator, discount rules, validity, limits, live voucher preview | **Mock-Only** (`src/data/couponsData.js`) |
| **Customer CRM (`CustomerCrmView.jsx`)** | 5 subviews: CRM Dashboard (pipeline + callbacks), All Enquiries (search, filter, status updates, details & Add Enquiry modals), Calls & Follow-ups, Customer Profiles, Converted Leads | **Mock-Only** (local state) |
| **Agent CRM (`AgentCrmView.jsx`)** | 6 subviews: Agent Dashboard, Partner Agencies (directory + Onboard Agency modal), Agent Enquiries, Agent Follow-ups, Agent Bookings, Commissions Ledger (Settle Payout) | **Mock-Only** (local state) |
| **Operations & Trips (`OperationsView.jsx`)** | 9 subviews: Ops Overview, Confirmed Bookings (Issue Voucher), Staff Assignments (Confirm Roster), Trip Batches & Fleet, Passenger Manifest (Check In), Day-wise Itinerary, Cancellations (Approve), Refunds Ledger (Process Refund), Vendors & Partners | **Mock-Only** (local state) |
| **Portal Hub (`PortalHub.jsx`)** | Empty placeholder file (0 bytes), unrouted | **Not Started (0%)** |

---

## 4. Exact UI-to-Backend API Integration Matrix (`src/services/api.js`)

### 4.1 Active Live API Calls
| Admin UI Component | Action / Trigger | `api.js` Method | Backend Endpoint | DB Table(s) |
|---|---|---|---|---|
| `LoginPage.jsx` | Submit login form | `authApi.adminLogin()` | `POST /api/admin/login` | `User` |
| `Navbar.jsx` | Click Logout | `authApi.adminLogout()` | `POST /api/admin/logout` | — |
| `DashboardView.jsx` | Mount / refresh | `packagesApi.getAll({ limit: 100 })` | `GET /api/packages?limit=100` | `AllPackages` |
| `DashboardView.jsx` | Mount / refresh | `bookingsApi.getAll({ limit: 100 })` | `GET /api/bookings?limit=100` | `Bookings`, `AllPackages` |
| `PackagesView.jsx` | List / paginate / search | `packagesApi.getAll(...)` | `GET /api/packages?...` | `AllPackages` |
| `PackagesView.jsx` | Create package | `packagesApi.create(payload)` | `POST /api/packages` | `AllPackages` |
| `PackagesView.jsx` | Update package | `packagesApi.update(id, payload)` | `PUT /api/packages/:id` | `AllPackages` |
| `PackagesView.jsx` | Delete package | `packagesApi.delete(id)` | `DELETE /api/packages/:id` | `AllPackages` |
| `BookingsView.jsx` | Load package dropdown | `packagesApi.getAll({ limit: 100 })` | `GET /api/packages?limit=100` | `AllPackages` |
| `BookingsView.jsx` | List departures | `bookingsApi.getAll({ limit: 100 })` | `GET /api/bookings?limit=100` | `Bookings`, `AllPackages` |
| `BookingsView.jsx` | Schedule departure | `bookingsApi.create(payload)` | `POST /api/bookings` | `Bookings` |
| `BookingsView.jsx` | Edit / inline status change | `bookingsApi.update(id, payload)` | `PUT /api/bookings/:id` | `Bookings` |
| `BookingsView.jsx` | Delete departure | `bookingsApi.delete(id)` | `DELETE /api/bookings/:id` | `Bookings` |
| `BlogsView.jsx` | List blogs | `blogsApi.getAll({ limit: 100 })` | `GET /api/blogs?limit=100` | `Blogs` |
| `BlogsView.jsx` | Create blog | `blogsApi.create(payload)` | `POST /api/blogs` | `Blogs` |
| `BlogsView.jsx` | Update / status / featured | `blogsApi.update(id, payload)` | `PUT /api/blogs/:id` | `Blogs` |
| `BlogsView.jsx` | Delete blog | `blogsApi.delete(id)` | `DELETE /api/blogs/:id` | `Blogs` |
| `BlogsView.jsx` | Upload cover image | `uploadApi.uploadSingle(file)` | `POST /api/upload/single` | Local disk (`public/uploads`) |
| `BlogsView.jsx` | Upload gallery images | `uploadApi.uploadMultiple(files)` | `POST /api/upload/multiple` | Local disk (`public/uploads`) |
| `UsersView.jsx` | Load users & pending agents | `usersApi.getAll({ limit: 100 })` | `GET /api/admin/users?limit=100` | `User` |
| `UsersView.jsx` | Approve pending agent | `usersApi.approveAgent(id)` | `PATCH /api/admin/agents/:id/approve` | `User` |
| `UsersView.jsx` | Reject pending agent | `usersApi.rejectAgent(id, reason)` | `PATCH /api/admin/agents/:id/reject` | `User` |

### 4.2 Defined in `api.js` but Unused in Components
- `authApi.getAdminProfile()` → `GET /api/admin/me`
- `packagesApi.getById(id)` → `GET /api/packages/:id`
- `blogsApi.getById(idOrSlug)` → `GET /api/blogs/:idOrSlug`
- `bookingsApi.getById(id)` → `GET /api/bookings/:id`
- `usersApi.updateStatus(userId, status)` → `PATCH /api/admin/users/:userId/status` *(ready to wire into `UsersView.jsx`'s Suspend/Activate button)*

### 4.3 Database Context (Backend has 5 Tables)
The backend SQL Server database currently has **5 tables**: `User`, `VerificationToken`, `AllPackages`, `Bookings`, and `Blogs`. See [rs-holidays-backend/PROJECT_DOCUMENTATION.md](../rs-holidays-backend/PROJECT_DOCUMENTATION.md) for the complete column-by-column schema.

---

## 5. Auth Flow, Completion Breakdown & Next Steps

### Authentication & Route Protection
1. `LoginPage.jsx` posts credentials to `POST /api/admin/login`. `api.js` saves the JWT in `localStorage` (`rs_admin_token`, `token`) and in a cookie (`token`, 24h), plus the user object in `localStorage` (`rs_admin_user`, `user`).
2. `ProtectedRoute` in `App.jsx` checks `authApi.isAuthenticated()` synchronously and redirects unauthorized visitors to `/`.
3. Non-login `401`/`403` responses call `clearStoredAuth()` in `api.js` *(note: does not yet auto-redirect to `/`, and `/api/admin/me` is not yet called on boot to validate expired JWTs)*.

### Module-by-Module Admin Panel Completion (~52% Overall)

| Module | Completion | Notes |
|---|---|---|
| Blogs (`BlogsView.jsx`) | 95% | Full CRUD + single/multi image upload |
| Login (`LoginPage.jsx`) | 90% | Live auth; `rememberMe` & Forgot Password pending |
| Bookings / Departures (`BookingsView.jsx`) | 90% | Full CRUD on departures |
| Packages (`PackagesView.jsx`) | 85% | Full CRUD + pagination; needs image upload UI + DB column |
| Layout & Routing (`App`, `Template`, `Sidebar`, `Navbar`) | 75% | Needs URL sync on sidebar click, CRM/Ops routes, and live notifications |
| Executive Dashboard (`DashboardView.jsx`) | 55% | Packages/Bookings live; Users KPI, Promos, and Enquiries mocked |
| Registered Users (`UsersView.jsx`) | 45% | List + Agent Approve/Reject live; Suspend API not wired; telemetry mocked |
| Coupons (`CouponsView.jsx`) | 35% | Full UI built, 0% backend integration |
| Customer CRM (`CustomerCrmView.jsx`) | 30% | 5 subviews UI built, 0% backend integration |
| Agent CRM (`AgentCrmView.jsx`) | 30% | 6 subviews UI built, 0% backend integration |
| Operations & Trips (`OperationsView.jsx`) | 30% | 9 subviews UI built, 0% backend integration |
| Portal Hub (`PortalHub.jsx`) | 0% | Empty file (0 bytes), unrouted |

### Priority Next Steps
1. **Wire `usersApi.updateStatus()`** in `UsersView.jsx` so Suspend/Activate persists to SQL Server.
2. **Add boot-time session validation** via `authApi.getAdminProfile()` (`GET /api/admin/me`) and auto-redirect to `/` on 401/403.
3. **Sync Sidebar navigation with React Router URLs** and register routes for `/admin/customer-crm/*`, `/admin/agent-crm/*`, and `/admin/ops/*`.
4. **Add Package image upload UI** once `image`/`images` columns are added to `AllPackages`.
5. **Connect Coupons, Customer CRM, Agent CRM, and Operations** to live backend APIs as those tables and endpoints are created.
6. **Clean up unused files:** `Sidebar.jsx.bak`, orphaned data files (`bookingsData.js`, `departurePassengers.js`, `tripsData.js`), unused CSS (`PortalHub.css`, `DepartureDetail.css`, `UpcomingTrips.css`), and the `"boostrap"` typo in `package.json`.
