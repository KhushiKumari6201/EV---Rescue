# EV Rescue — System Architecture

> **Status:** Living architecture document, kept in sync with the code. Phases 1–9 are implemented (public website, authentication, customer dashboard shell with profile + password + vehicles, charging estimate flow with server-side pricing, booking **persistence** with reviews/notifications/complaints, and the Phase 9 **driver panel** — job pool/accept, status advancement and payments arrive in later phases). Features planned for later phases are marked "planned"/"later" below.
> This file is the single source of truth for how EV Rescue is built.
> If implementation needs to differ, update this document first.

**Brand:** EV RESCUE — _"Charge Anywhere, Get Help Everywhere."_
**Platform:** Responsive web application (NOT Flutter, NOT Android). One website, role-based dashboards after login.

---

## Table of Contents

1. [System Architecture](#1-system-architecture)
2. [Modules](#2-modules)
3. [User Roles and Permissions](#3-user-roles-and-permissions)
4. [Booking Data Flow (Creation to Completion)](#4-booking-data-flow-creation-to-completion)
5. [MongoDB Models and Relationships](#5-mongodb-models-and-relationships)
6. [REST API Endpoints](#6-rest-api-endpoints)
7. [Socket.IO Events](#7-socketio-events)
8. [Folder Structure](#8-folder-structure)
9. [Real vs Simulated vs Not Included](#9-real-vs-simulated-vs-not-included)
10. [Assumptions and Environment Variables](#10-assumptions-and-environment-variables)

---

## 1. System Architecture

EV Rescue is a two-application monorepo:

- **`client/`** — React single-page app (Vite, JavaScript, Tailwind CSS v4, React Router, Axios, socket.io-client, Leaflet + react-leaflet). Runs in the browser for all three roles.
- **`server/`** — Node.js + Express REST API and Socket.IO server (ES modules). Stateless HTTP layer that talks to MongoDB Atlas, Razorpay (TEST mode) and the browsers of connected users.

### 1.1 High-Level Architecture Diagram

```mermaid
flowchart TB
    subgraph Users["Users (web browser)"]
        CUST["Customer"]
        DRIV["Driver"]
        ADM["Admin"]
    end

    subgraph Client["client/ - React SPA (Vite, JavaScript)"]
        UI["Pages + reusable components (Tailwind CSS v4, React Router)"]
        CTX["AuthContext + SocketContext"]
        AXIOS["Axios client (JWT Bearer header)"]
        SOCKC["socket.io-client"]
        MAP["Leaflet map component"]
    end

    subgraph Server["server/ - Node.js + Express (ES modules)"]
        MW["Middleware: helmet, cors, morgan, JWT auth, RBAC, validator, error handler"]
        RT["Routes /api/*"]
        CTRL["Controllers (business logic)"]
        UTIL["Utils: pricing, haversine, status rules, reference generator, Razorpay verify, notify"]
        MODELS["Mongoose models"]
        SOCK["Socket.IO server (JWT handshake auth + rooms)"]
    end

    DB[("MongoDB Atlas")]
    RZP["Razorpay TEST mode (orders, checkout, refunds)"]
    OSM["OpenStreetMap tile servers"]

    Users --> Client
    AXIOS -->|"HTTPS JSON + JWT"| MW
    MW --> RT --> CTRL
    CTRL --> UTIL
    CTRL --> MODELS --> DB
    CTRL --> SOCK
    SOCK --> MODELS
    SOCK --> UTIL
    SOCKC <-->|"WebSocket + JWT"| SOCK
    UI --> SOCKC
    CTX --> SOCKC
    MAP -->|"map tiles"| OSM
    UI -.->|"Razorpay Checkout popup (test mode)"| RZP
    CTRL -->|"create order, verify signature, refund"| RZP
```

### 1.2 Request Lifecycle (every REST call)

```mermaid
flowchart LR
    A["Browser action"] --> B["Axios request<br/>Authorization: Bearer token"]
    B --> C["helmet, cors, morgan, express.json"]
    C --> D["Route match /api/..."]
    D --> E["auth middleware<br/>verify JWT, load active user"]
    E --> F["authorize(...)<br/>role check"]
    F --> G["express-validator rules<br/>+ validate middleware"]
    G --> H["Controller<br/>ownership + business rules"]
    H --> I["Mongoose model<br/>schema validation"]
    I --> J[("MongoDB Atlas")]
    J --> K["JSON response<br/>success, data, message"]
    E -.->|"401"| X["Error handler<br/>success: false, message"]
    F -.->|"403"| X
    G -.->|"422"| X
    H -.->|"400 / 404 / 409"| X
```

**Rules applied at every layer**

| Layer | Responsibility |
|---|---|
| `helmet`, `cors`, `morgan` | Security headers, allow only `CLIENT_URL`, request logging |
| `auth.middleware.js` | `protect`: read `Authorization: Bearer <token>`, verify JWT, load the fresh user from DB, reject with `401` if the header/token is missing or invalid or if `isActive === false` |
| `role.middleware.js` | `authorize('admin')`, `authorize('driver')`, etc. Rejects with `403` |
| `rateLimit.middleware.js` | `loginLimiter` (10 failed attempts / 15 min / IP, successful logins skipped) and `registerLimiter` (20 sign-ups / hour / IP) on auth routes; answers `429 RATE_LIMITED` with `RateLimit-*` headers |
| Route validators | `express-validator` chains declared in route files (never trust the body); failures become `422` with `errors: [{ field, message }]` via `validate.middleware.js` |
| Controllers | Ownership checks (e.g. booking belongs to this customer), status-transition rules, server-side price calculation |
| Models | Second line of defense: enums, required fields, min/max, unique indexes |
| `error.middleware.js` | One consistent error shape; no stack traces in production |

**API response convention**

```json
// Success
{ "success": true, "message": "Booking created", "data": { "...": "..." } }

// Error
{ "success": false, "message": "Not allowed to view this booking", "errors": [] }
```

**Auth model**

- JWT signed with `JWT_SECRET`, payload `{ sub: userId, role }`, expiry from `JWT_EXPIRES_IN` (default `7d`). Token signing fails clearly while `JWT_SECRET` is empty or still the `.env.example` placeholder.
- The token is stored in `localStorage` on the client and attached to every Axios request as `Authorization: Bearer <token>` (Socket.IO handshake reuse arrives in a later phase). If a request that carried a token gets `401`, the Axios interceptor clears the saved session and notifies `AuthContext`, which logs the user out.
  (Simple for a beginner-friendly project. Trade-off: `localStorage` is readable by JavaScript. React's default escaping plus `helmet` reduce XSS risk. Moving to httpOnly cookies is a noted future hardening step, not part of v1.)
- `protect` reloads the fresh user from MongoDB on every protected request, so a deactivated account (`isActive: false`) or a changed role takes effect immediately even with an old token. The same token will authenticate Socket.IO in a later phase.
- Passwords are hashed with `bcryptjs` in a Mongoose pre-save hook (`12` rounds). `passwordHash` has `select: false` and auth responses are built from an explicit public-field list, so the hash never leaves the server.
- Public registration creates **customer** accounts only: the controller always sets `role: 'customer'`, and a supplied `role` other than `customer` is rejected with `422`. Driver accounts/onboarding and the `Driver` profile arrive in a later phase. The `admin` account is created by `npm run seed:admin` (`server/src/utils/seedAdmin.js`) using `ADMIN_*` values from `server/.env`.
- Self-service profile and password (Phase 5): `PUT /api/users/profile` only edits `name` + `phone` on `req.user` (read-only fields rejected with `422`); `PUT /api/users/change-password` requires the current password, and a wrong current password returns `400` (not `401`) so the client's `401` auto-logout does not fire. Because tokens are stateless JWTs with no revocation list, a token issued before a password change stays valid until it expires (see section 10.1).

### 1.3 Realtime Architecture

- Socket.IO runs on the same HTTP server as Express (`server/server.js` creates the HTTP server, attaches Express and Socket.IO).
- On connection, the handshake middleware verifies the JWT and attaches `socket.user` (fresh from DB). The server then joins the socket to rooms **server-side** (it never trusts a room name sent by the client):
  - `user:<userId>` — every authenticated user (personal notifications).
  - `role:admin` — admins.
  - `role:driver` — drivers whose `verificationStatus === 'approved'` only.
- Controllers emit events through helpers in `src/utils/socket.js` (`getIO`, `emitToUser`, `emitToRole`, `emitToBooking`) after the database write succeeds. Events are best-effort: the database is the source of truth, and clients re-fetch over REST after a disconnect/reconnect.
- Booking/assistance "rooms" (`booking:<id>`, `assistance:<id>`) are joined only after a participant check (customer owner, assigned driver, admin). See section 7.

---

## 2. Modules

### 2.1 Client Modules (React SPA)

| Module | Pages / Components | Purpose |
|---|---|---|
| Design system | `components/` (Button, Input, Card, Badge, Modal, Accordion, Navbar, Footer, Logo, Icon, Container, SectionTitle, PageHeader, CtaBand), `index.css` Tailwind v4 `@theme` tokens | Consistent, responsive, premium-minimal UI in the brand colors: dark green, light green, white, light grey |
| Public site (Phase 3 — Done) | `pages/public/{Home,About,Services,HowItWorks,Pricing,Contact,NotFound}.jsx`, `components/home/*`, `components/{ContactForm,ServiceDetails,PricingCards}.jsx`, `utils/siteData.js` | Brand landing page with tagline, services, pricing, FAQ, contact section and inner pages; CTAs lead to the real Signup/Login pages |
| Auth & session (Phase 4 — Done, extended in Phase 5) | `pages/auth/{Login,Signup}.jsx`, `components/{AuthShell,FormAlert,FormSuccess,PageLoader}.jsx`, `context/AuthContext.jsx` + `authContext.js`, `hooks/useAuth.js`, `services/{http,auth.service,user.service}.js`, `utils/{authStorage,roles,apiError,authValidation}.js` | Real login + customer sign-up forms with browser validation and server field errors; token/user in `localStorage`; saved session verified with `GET /api/auth/me` on load; JWT attached by Axios; auto-logout on `401`; redirect to the role dashboard after login/sign-up; `updateUser()` refreshes the cached user after a profile edit; browser validation helpers for profile + change-password forms |
| Routing & guards (Phase 4 — Done, extended in Phase 5) | `routes/AppRoutes.jsx`, `routes/ProtectedRoute.jsx`, `layouts/PublicLayout.jsx`, `layouts/CustomerLayout.jsx` | Public routes, `/login`, `/signup`, `/dashboard` redirect, guarded role areas using `<ProtectedRoute allowedRoles={[...]} />`; wrong-role visits go to the user's own dashboard; all customer pages live under `/customer` inside `CustomerLayout`; driver pages live under `/driver` inside `DriverLayout` (Phase 9); the admin placeholder stays in `PublicLayout` |
| Customer dashboard shell (Phase 5 — Done) | `layouts/CustomerLayout.jsx`, `utils/customerNav.js`, `components/customer/{StatCard,CustomerComingSoon}.jsx`, `pages/customer/{Dashboard,Profile,NewBooking,Bookings,NewAssistance,AssistanceList,Vehicles,Stations,Notifications}.jsx` | Fixed dark sidebar on desktop (`lg+`) + off-canvas drawer on tablet/mobile (backdrop, Escape, route change and browser Back close it; `inert` while closed; scroll lock) + sticky topbar with page label, user name/role and **Log out**. Dashboard overview: greeting, stat cards showing `—` / "No data yet" (except Saved vehicles / Active bookings / Completed rescues, which show real counts), quick actions, real account card. My Profile: edit name + phone, change password. The remaining menu pages are clearly labelled "Coming soon" placeholders so every sidebar link works (My Vehicles Phase 6; Book/Emergency Charging + confirm Phase 7–8; Reviews + Help & Support Phase 8) |
| Admin dashboard (Phase 4 — placeholder) | `components/RoleDashboardPlaceholder.jsx`, `pages/admin/Dashboard.jsx` | Clearly labeled "Placeholder dashboard" at `/admin/dashboard` showing only real account details (`/api/auth/me`) and a "what's coming next" list. No fake metrics or tools. (Driver/customer placeholders were replaced by real shells in Phases 5 and 9.) |
| Customer: vehicles (Phase 6 — Done) | `pages/customer/Vehicles.jsx`, `components/customer/VehicleFormModal.jsx`, `services/vehicle.service.js`, `utils/{vehicleData,vehicleValidation}.js` | Real garage at `/customer/vehicles`: card list with empty/loading/error states, Add/Edit modal form with a popular-Indian-EV quick-fill dropdown (brand/model/type/battery/connector are pre-filled but stay editable), delete-confirmation modal, set-default action. Dashboard "Saved vehicles" stat shows the real count |
| Customer: stations (Phase 6 — planned) | `pages/customer/Stations.jsx` (labelled placeholder today), `components/map/StationsMap.jsx` | Map of **sample** charging stations (clearly labeled), filter by connector |
| Customer: bookings (Phases 7–8 — Done) | `pages/customer/NewBooking.jsx`, `EmergencyBooking.jsx`, `BookingSummary.jsx`, `Bookings.jsx` (real history + status filter), `BookingDetails.jsx`, `components/map/LocationPicker.jsx`, `components/booking/{PriceEstimationCard,StatusBadge}.jsx`, `services/booking.service.js`, `utils/{bookingValidation,formatCurrency,formatDate}.js` | Book/Emergency Charging estimate → Booking Summary **Confirm booking** saves a `Pending` booking (server repriced, pin required, no payment yet) → My Bookings history with status filter → Booking Detail with stored breakdown, status timeline, cancel (Pending/Accepted) and review-after-completion. Driver assignment, status advancement, live tracking and payments arrive in later phases |
| Customer: reviews + help (Phase 8 — Done) | `pages/customer/Reviews.jsx`, `Help.jsx`, `components/review/RatingInput.jsx`, `services/{review,complaint,notification}.service.js`, `utils/{reviewValidation,complaintValidation}.js` | Reviews page: rate each Completed booking once (star picker + comment) and list your reviews. Help & Support: complaint form (topic, optional related booking, message) saved via `POST /api/complaints`, with contact details labelled as sample demo data. Notifications are API-listable (`GET /api/notifications`); the bell/page UI is a later phase |
| Customer: assistance (later phase) | `NewAssistance.jsx`, `AssistanceList.jsx` (labelled placeholders today), `AssistanceDetails.jsx`, `components/assistance/*`, `services/assistance.service.js` | Create roadside assistance requests and track them |
| Customer: payments | `components/payment/PaymentSummary.jsx`, `PayNowButton.jsx`, `services/payment.service.js` | Pay a completed service via Razorpay Checkout (TEST mode), show paid status |
| Customer: reviews | `components/review/StarRating.jsx`, `ReviewForm.jsx`, `ReviewList.jsx`, `services/review.service.js` | Rate the driver once per completed booking |
| Notifications (Phase 8 API — Done; UI later) | `pages/customer/Notifications.jsx` (labelled placeholder today), `services/notification.service.js` (list request ready), `components/layout/NotificationBell.jsx`, `NotificationList.jsx`, `context/SocketContext.jsx` (later) | `GET /api/notifications` already returns the customer's persisted notifications; the bell/list page + live toast/badge via `notification:new` arrive in a later phase |
| Driver panel (Phase 9 — Done) | `layouts/DriverLayout.jsx`, `utils/driverNav.js`, `pages/driver/{Dashboard,Profile,Bookings,Earnings,Requests}.jsx`, `services/driver.service.js` | Real driver shell (same login page, role redirect to `/driver/dashboard`): Dashboard with online/offline toggle (approval + van guards server-side), today's/total earnings stats, assigned-van card and recent bookings; read-only Profile (account/licence/approval/location/van); Booking History with status filter; Earnings page (daily/total + completed list, payouts not processed yet). **Booking Requests is a labelled placeholder** — job pool/accept/status flow arrives in Phase 11 |
| Admin tools (later phases) | `pages/admin/Users.jsx`, `Drivers.jsx`, `Vans.jsx`, `Bookings.jsx`, `Assistance.jsx`, `Pricing.jsx`, `Reviews.jsx`, `services/admin.service.js` | Manage users, approve drivers, manage vans + assignments, monitor all jobs, manage pricing, moderate reviews (today `/admin/dashboard` is a placeholder) |
| Maps | `components/map/MapView.jsx`, `LocationPicker.jsx`, `LiveTrackingMap.jsx`, `StationsMap.jsx` | Leaflet + OpenStreetMap tiles; pin picking, "use my location", live van marker |
| Shared utilities | `utils/formatDate.js`, `vehicleData.js`, `vehicleValidation.js`, `bookingValidation.js`, `formatCurrency.js` (live), `constants.js` (later) | Status labels/colors, connector types, issue types, INR and date formatting |

**Client rules**

- All displayed prices come from the server (`estimatedPrice`, `finalPrice`, `/estimate` responses). The client never computes a price it sends to the server.
- Role is read from `AuthContext`; `ProtectedRoute allowedRoles={[...]}` prevents rendering another role's pages, but the server (`protect` + `authorize`) is still the real gate.
- Every page is responsive (mobile → tablet → desktop). The customer area uses `CustomerLayout` and the driver area uses `DriverLayout` (both: fixed desktop sidebar + mobile drawer + sticky topbar); the admin shell arrives with its real tools. Unbuilt pages must stay clearly labelled placeholders, and stat cards must not show invented numbers.

### 2.2 Server Modules (Express + Mongoose + Socket.IO)

| Module | Routes file | Controller | Models used | Key responsibilities |
|---|---|---|---|---|
| Auth (Phase 4 — Done) | `auth.routes.js` | `auth.controller.js` | User | Register (customer only), login, `me` |
| Users (Phase 5 — Done) | `user.routes.js` | `user.controller.js` | User | Update own name + phone (`PUT /api/users/profile`); change own password with current-password check (`PUT /api/users/change-password`). Admin list/view/activate/deactivate users is planned for a later phase |
| Vehicles (Phase 6 — Done) | `vehicle.routes.js` | `vehicle.controller.js` | Vehicle | Customer-only CRUD on own vehicles (`protect` + `authorize('customer')`, every query scoped to `owner = req.user._id`), default vehicle (first vehicle auto-default; deleting the default promotes the newest remaining), soft delete, globally unique plate among active vehicles (`utils/plateNumber.js`, `utils/publicVehicle.js`) |
| Stations (sample) | `station.routes.js` | `station.controller.js` | — (`utils/sampleStations.js`) | Read-only sample station list with distance filter; response flags `simulated: true` |
| Pricing (Phase 7 — Done) | `pricing.routes.js` | `pricing.controller.js` | Pricing | `GET /api/pricing/active` for any logged-in role; seed default via `npm run seed:pricing` (`utils/seedPricing.js`). Admin create/update/activate price lists is planned for a later phase |
| Bookings (Phases 7–8 — Done) | `booking.routes.js` | `booking.controller.js` | Booking, Vehicle, Pricing, Review, Notification | Estimate (saves nothing) + create (`Pending`, server-repriced snapshot), `GET /my` with status filter, `GET /:id` (owner/assigned driver/admin), cancel while Pending/Accepted. Accept/assign/status advancement arrives in Phase 11 |
| Reviews (Phase 8 — Done) | `review.routes.js` | `review.controller.js` | Review, Booking, Vehicle, Notification | Create (own Completed booking only, once per booking), `GET /my` with booking summaries. Admin hide/unhide planned |
| Notifications (Phase 8 — Done, API only) | `notification.routes.js` | `notification.controller.js` | Notification | `GET /` own list newest first + `unreadCount`, `?unread=true`. Created via best-effort `utils/notify.js`; Socket.IO push + mark-read UI later |
| Complaints (Phase 8 — Done) | `complaint.routes.js` | `complaint.controller.js` | Complaint, Booking, Notification | `POST /` from Help & Support (own booking optional), admins notified. Admin triage planned |
| Payments | `payment.routes.js` | `payment.controller.js` | Payment, Booking, AssistanceRequest | Create Razorpay order, verify signature, list/view, admin refund |
| Drivers (Phase 9 — Done) | `driver.routes.js` | `driver.controller.js` | Driver, ServiceVan, Booking, Review, Vehicle | Own profile (`GET /me`), availability toggle (`PATCH /me/status` with approval/van guards + optional coordinates), earnings (`GET /me/earnings`, computed from Completed bookings), history (`GET /me/history`). Admin list/verification planned |
| Service vans (Phase 9 — seed only) | — (seed script) | — | ServiceVan, Driver | No van APIs yet: `npm run seed:driver` creates/updates the test van and assigns it. Admin CRUD/assign/status endpoints planned |
| Assistance | `assistance.routes.js` | `assistance.controller.js` | AssistanceRequest, Vehicle, Pricing, Driver, ServiceVan, Notification | Estimate, create, accept/assign, status flow, cancel |
| Admin | `admin.routes.js` | `admin.controller.js` | all | Dashboard aggregate numbers, recent activity (planned) |
| Realtime | `sockets/index.js`, `booking.socket.js`, `assistance.socket.js` | — | Booking, AssistanceRequest, Driver, ServiceVan | JWT handshake, rooms, driver location relay, subscription checks |
| Shared (Phase 4 base, extended in Phase 5) | — | — | — | Middleware: `protect` (`auth.middleware.js`), `authorize(...roles)` (`role.middleware.js`), `rateLimit.middleware.js`, `validate.middleware.js`, `error.middleware.js` (`notFound` + central `errorHandler`). Utils: `ApiError.js`, `asyncHandler.js`, `generateToken.js`, `phone.js`, `plateNumber.js`, `publicUser.js` (explicit public-field serializer — no `passwordHash` ever leaves the API), `publicVehicle.js`, `publicPricing.js`, `priceCalculator.js` (Phase 7 server-side charging price calculator), `constants.js`, `seedAdmin.js`, `seedPricing.js`. Haversine, status transition map, reference generator, Razorpay signature check, notify helper and socket helpers arrive with their modules |

Only the folders listed in `AGENTS.md` are used under `server/src`: `config`, `models`, `controllers`, `routes`, `middleware`, `sockets`, `utils` (plus `app.js` and `server.js`). Validation chains live in the route files; business helpers live in `utils/`.

---

## 3. User Roles and Permissions

There is **one user collection** (`User`) with `role: 'customer' | 'driver' | 'admin'`. In the full design a driver is a `User` with `role: 'driver'` plus a linked `Driver` profile. **Phase 4 implemented the `User` model and customer self-registration** — there is no `Driver` model/profile yet and no public driver sign-up (driver onboarding arrives in a later phase). Admin is created only by `npm run seed:admin`. **Phase 5 adds self-service profile editing (name + phone) and password change for every logged-in role** (`PUT /api/users/profile`, `PUT /api/users/change-password`); both endpoints only ever edit `req.user`, so nobody can change another account.

### 3.1 Permission Matrix

| Capability | Customer | Driver | Admin |
|---|---|---|---|
| Register | Yes (public sign-up creates customer accounts only) | No public sign-up (driver accounts arrive in a later phase) | No public sign-up (created by `npm run seed:admin`) |
| Login / logout | Yes | Yes | Yes |
| View / edit own profile, change password | Yes | Yes | Yes |
| Manage own vehicles (create, edit, soft delete, default) | Yes | No | No |
| Browse sample charging stations | Yes | Yes | Yes |
| View active pricing (for estimates) | Yes | Yes | Yes |
| Create charging booking | Yes (own) | No | No |
| Create roadside assistance request | Yes (own) | No | No |
| View bookings / assistance requests | Own only | Pending pool (limited fields) + jobs assigned to self | All |
| Accept a pending job | No | Yes (approved, available, has van) | No (uses Assign instead) |
| Assign / reassign driver + van | No | No | Yes |
| Advance job status (On The Way, Arrived, Charging, Completed) | No | Assigned driver only | No |
| Cancel booking / assistance request | Own, only before `Charging` (assistance: before `Completed`) | No | Any request in a cancellable status |
| See customer phone number | Own | Only after accepting the job | Yes |
| Send live location for a job | No | Assigned driver, while job is `Accepted` / `On The Way` / `Arrived` | No |
| Create payment order / pay | Own completed & unpaid job | No | No |
| Verify payment | Own payment (gateway signature handshake) | No | No |
| View payments | Own | No | All |
| Refund a payment (Razorpay TEST) | No | No | Yes |
| Review a driver | Own completed booking, once | No | No |
| Read driver reviews | Yes | Own received reviews | All (including hidden) |
| Hide / unhide a review | No | No | Yes |
| Edit own driver profile, toggle availability | No | Yes (own, when approved; not while `busy`) | View all drivers |
| Approve / reject / suspend drivers | No | No | Yes |
| Manage service vans, assign vans to drivers | No | View assigned van only | Yes |
| Manage pricing lists (create, edit, activate) | No | No | Yes |
| Manage users (list, view, activate/deactivate) | No | No | Yes (cannot deactivate self) |
| Notifications | Own | Own | Own |
| Admin dashboard statistics | No | No | Yes |

### 3.2 Enforcement Rules

1. **Every protected route** runs `protect` first, then `authorize(...roles)` where the role is restricted.
2. **Ownership is checked in the controller, not the route.** Examples:
   - `GET /api/bookings/:id` → customer must be `booking.customer`; driver must be the assigned driver; admin is allowed.
   - `PUT /api/vehicles/:id` → `vehicle.owner` must equal `req.user._id`.
   - `PATCH /api/notifications/:id/read` → `notification.recipient` must equal `req.user._id`.
   - Unauthorized access to another user's resource returns `403` (or `404` when hiding existence is preferable).
3. **Field-level visibility:** list/detail responses are built with explicit field projections (no `passwordHash`). Customer phone number is included for a driver only after `driver` is set on the job.
4. **Driver eligibility:** a driver can accept jobs only if `verificationStatus === 'approved'`, `status === 'available'`, has an active assigned van whose `status === 'idle'` and whose `connectorTypes` include the booking's `connectorType`.
5. **Admin self-protection:** an admin cannot deactivate their own account; the last active admin cannot be deactivated.
6. **Account deactivation:** `isActive: false` blocks login and rejects existing tokens/sockets on their next request.

---

## 4. Booking Data Flow (Creation to Completion)

This section describes one **charging booking** (`Booking`). A roadside `AssistanceRequest` follows the same shape without the `Charging` step and with `issueType`/`issueFee` instead of energy.

### 4.1 Booking Status State Machine

Stored values match `AGENTS.md` exactly: `Pending`, `Accepted`, `On The Way`, `Arrived`, `Charging`, `Completed`, `Cancelled`.

```mermaid
stateDiagram-v2
    state "On The Way" as OnTheWay
    [*] --> Pending: Customer creates booking
    Pending --> Accepted: Driver accepts or Admin assigns
    Pending --> Cancelled: Customer or Admin cancels
    Accepted --> OnTheWay: Assigned driver starts trip
    Accepted --> Cancelled: Customer or Admin cancels
    OnTheWay --> Arrived: Assigned driver arrives
    OnTheWay --> Cancelled: Customer or Admin cancels
    Arrived --> Charging: Assigned driver starts charging
    Arrived --> Cancelled: Customer or Admin cancels
    Charging --> Completed: Assigned driver completes with deliveredKwh
    Completed --> [*]
    Cancelled --> [*]
```

### 4.2 Transition Rules

| From | To | Who | Server checks / side effects |
|---|---|---|---|
| — | `Pending` | Customer | Valid vehicle (owned, active), active charging `Pricing`, location + connector + `requestedKwh`; computes `estimatedPrice`; sets `paymentStatus: 'unpaid'` |
| `Pending` | `Accepted` | Driver (accept) or Admin (assign) | Driver approved/available, van idle and supports connector; atomic claim; driver → `busy`, van → `on_trip`; computes `distanceKm` (Haversine) and refreshes `estimatedPrice` with distance fee |
| `Pending`, `Accepted`, `On The Way`, `Arrived` | `Cancelled` | Customer (owner) or Admin | Not allowed once `Charging` started; if a driver was assigned, driver → `available`, van → `idle`; stores `cancellation` subdocument |
| `Accepted` | `On The Way` | Assigned driver | Driver location sharing becomes active |
| `On The Way` | `Arrived` | Assigned driver | Location sharing stays active until `Charging` starts |
| `Arrived` | `Charging` | Assigned driver | Live location updates stop |
| `Charging` | `Completed` | Assigned driver | Body must include `deliveredKwh` (`0.1`–`200`); server recomputes `finalPrice` from the stored `Pricing` snapshot; driver → `available`, van → `idle`, `completedBookings += 1`; `paymentStatus` remains `unpaid` until paid |
| `Completed`, `Cancelled` | — | — | Terminal. No further status changes |

Every transition pushes one entry to `statusHistory`: `{ status, changedAt, changedBy, note }`.

### 4.3 End-to-End Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor C as Customer
    participant API as Express API
    participant S as Socket.IO
    participant DB as MongoDB Atlas
    actor D as Driver
    participant R as Razorpay TEST

    Note over C,DB: 1. Create booking (Pending)
    C->>API: POST /api/bookings (JWT, vehicleId, location, connectorType, requestedKwh)
    API->>API: verify JWT, authorize(customer), validate body
    API->>DB: load Vehicle (must belong to customer, active) + active charging Pricing
    API->>API: calculate estimatedPrice server-side (utils/pricing.js)
    API->>DB: insert Booking (status Pending, estimatedPrice, statusHistory)
    API->>DB: insert Notification for customer
    API->>S: booking:new to role:driver + role:admin
    API->>S: booking:updated + notification:new to user:customer
    API-->>C: 201 Created (booking)

    Note over D,DB: 2. Driver accepts (Pending to Accepted)
    D->>API: POST /api/bookings/:id/accept
    API->>API: authorize(driver), approved + available + idle compatible van
    API->>DB: atomic findOneAndUpdate(status Pending to Accepted, set driver + van)
    API->>DB: driver.status = busy, van.status = on_trip, distanceKm, refresh estimatedPrice
    API->>DB: insert Notifications (customer, driver)
    API->>S: booking:updated to booking room, customer, driver, admins
    API-->>D: 200 OK (customer contact + location now visible)

    Note over D,DB: 3. Trip and charging (On The Way, Arrived, Charging)
    D->>API: PATCH /api/bookings/:id/status status = On The Way
    API->>API: actor is assigned driver, transition allowed
    API->>DB: update status, push statusHistory, insert Notification
    API->>S: booking:updated to booking room, customer, admins
    loop While Accepted, On The Way, Arrived
        D->>S: driver:location bookingId, lat, lng
        S->>DB: update Driver + ServiceVan currentLocation (throttled)
        S->>C: booking:location (room booking:id)
    end
    D->>API: PATCH /api/bookings/:id/status status = Arrived
    API->>S: booking:updated
    D->>API: PATCH /api/bookings/:id/status status = Charging
    API->>S: booking:updated

    Note over D,DB: 4. Complete and final price (Charging to Completed)
    D->>API: PATCH /api/bookings/:id/status status = Completed, deliveredKwh
    API->>API: validate deliveredKwh, recompute finalPrice from stored Pricing
    API->>DB: status Completed, finalPrice, driver available, van idle, notifications
    API->>S: booking:updated to booking room, customer, admins
    API-->>D: 200 OK

    Note over C,R: 5. Payment (Razorpay TEST mode)
    C->>API: POST /api/payments/create-order referenceType = booking, referenceId
    API->>API: owner check, status Completed, paymentStatus unpaid
    API->>R: orders.create amount = finalPrice.totalAmount in paise
    R-->>API: razorpayOrderId
    API->>DB: insert Payment (status created), link booking.payment
    API-->>C: order details (keyId, orderId, amount)
    C->>R: Razorpay Checkout (test card or UPI)
    R-->>C: success callback (order_id, payment_id, signature)
    C->>API: POST /api/payments/verify (order_id, payment_id, signature)
    API->>API: HMAC SHA256 signature check, amount and ownership match
    API->>DB: Payment paid, Booking paymentStatus paid, insert Notification
    API->>S: payment:updated to customer + role:admin
    API-->>C: 200 OK (paid)

    Note over C,DB: 6. Review (after completion)
    C->>API: POST /api/reviews bookingId, rating, comment
    API->>API: owner check, booking Completed, no existing review
    API->>DB: insert Review, recompute Driver ratingAvg and ratingCount
    API->>S: notification:new to driver
    API-->>C: 201 Created
```

### 4.4 Step-by-Step Data Flow

**Step 1 — Customer creates a booking**

1. Customer picks a vehicle (from `GET /api/vehicles`), drops a pin on the Leaflet map (`LocationPicker`) or uses browser geolocation, types an address, chooses a connector type, and enters estimated `requestedKwh`.
2. Client optionally calls `POST /api/bookings/estimate` to show a server-calculated estimate. The client displays it as **"Estimate"**.
3. Client calls `POST /api/bookings`. Server:
   - validates JWT, role `customer`, and the body;
   - loads the vehicle and checks `owner === req.user._id` and `isActive`;
   - loads the single active `Pricing` with `serviceType: 'charging'`;
   - computes `estimatedPrice` with `utils/pricing.js` (`distanceFee = 0` at this point because no van is assigned);
   - generates `bookingNumber` (`BK-YYYYMMDD-XXXX`) and inserts the booking with `status: 'Pending'`, `paymentStatus: 'unpaid'` and the first `statusHistory` entry;
   - creates a `Notification` for the customer and emits `booking:new` (to `role:driver`, `role:admin`), `booking:updated` and `notification:new` (to `user:<customerId>`);
   - auto-joins all of the customer's connected sockets to `booking:<bookingId>`.

**Step 2 — A driver accepts (or an admin assigns)**

1. Driver sees pending jobs via `GET /api/bookings/available` and `booking:new` events.
2. Driver calls `POST /api/bookings/:id/accept`. Server loads the driver profile and checks: `verificationStatus === 'approved'`, `status === 'available'`, assigned van active with `status === 'idle'` and `connectorTypes` containing the booking's connector.
3. **Race protection:** the booking is claimed with a conditional atomic update:
   `Booking.findOneAndUpdate({ _id, status: 'Pending', driver: null }, { $set: { status: 'Accepted', driver, serviceVan }, $push: { statusHistory } }, { new: true })`.
   If it returns `null`, another driver already accepted → `409 Conflict`.
4. The controller then updates the driver (`status: 'busy'`), the van (`status: 'on_trip'`), computes `distanceKm = haversine(van.currentLocation, booking.location)` (fallback: driver's location, else `0`), and refreshes `estimatedPrice` with the distance fee. If a follow-up update fails, the booking claim is reverted and an error is returned.
5. Notifications are inserted for customer and driver; the driver's sockets are joined to `booking:<id>`; `booking:updated` is emitted to the booking room, the customer, the driver and admins.
6. From now on the driver's `GET /api/bookings/:id` includes customer name, phone and exact location; the customer's includes driver name/phone and van code.

**Admin assign** (`POST /api/bookings/:id/assign`) performs the same checks and updates for a chosen `driverId` + `vanId`, and may reassign an `Accepted` booking (old driver → `available`, old van → `idle`, then new ones reserved).

**Step 3 — On The Way → Arrived → Charging**

1. The driver sends `PATCH /api/bookings/:id/status { "status": "On The Way" }`. Only the assigned driver may do this, and only from `Accepted`.
2. While the job is `Accepted`, `On The Way` or `Arrived`, the driver's browser sends `driver:location { bookingId, lat, lng, heading?, speed? }` over Socket.IO (throttled, e.g. every 5 seconds). The handler verifies the sender is the assigned driver and the status allows it, updates `Driver.currentLocation` and `ServiceVan.currentLocation` (DB write throttled to at most once every 5 seconds), and emits `booking:location` to `booking:<id>`.
3. The customer's `BookingDetails` page shows the van marker moving on `LiveTrackingMap` and the status stepper. On page refresh the page re-fetches `GET /api/bookings/:id` and re-subscribes with `booking:subscribe` (participant check).
4. `Arrived` then `Charging` are advanced the same way. Each change appends to `statusHistory`, creates a customer notification and emits `booking:updated`.

**Step 4 — Complete and final price**

1. Driver calls `PATCH /api/bookings/:id/status { "status": "Completed", "deliveredKwh": 12.5 }` from `Charging`.
2. Server validates `deliveredKwh` (`0.1`–`200`) and recalculates `finalPrice` using the **stored `Pricing` reference** (not the client and not whatever pricing is active now). Energy uses `deliveredKwh`; distance uses the stored `distanceKm`.
3. Booking: `status: 'Completed'`, `finalPrice`, `statusHistory` entry. Driver: `status: 'available'`, `completedBookings += 1`. Van: `status: 'idle'`.
4. Customer notification: "Service completed — amount payable ₹X". `booking:updated` is emitted. Payment is now possible (`paymentStatus: 'unpaid'`).

**Step 5 — Payment (Razorpay TEST mode)**

1. Customer calls `POST /api/payments/create-order { referenceType: 'booking', referenceId }`.
2. Server checks ownership, `status === 'Completed'`, `paymentStatus === 'unpaid'`. Amount is taken **from `finalPrice.totalAmount` in the database**; any amount sent by the client is ignored.
3. Razorpay order is created with `amount = Math.round(totalAmount * 100)` (paise) and `currency: 'INR'`. A `Payment` document is inserted/updated with `status: 'created'` and `booking.payment` is linked. Response returns `{ keyId, orderId, amount, currency, name, description }`.
4. The browser opens Razorpay Checkout (test card/UPI). On success the client receives `razorpay_order_id`, `razorpay_payment_id`, `razorpay_signature` and posts them to `POST /api/payments/verify`.
5. Server recomputes `HMAC-SHA256(order_id + "|" + payment_id, RAZORPAY_KEY_SECRET)` and compares with the signature; it also confirms the payment belongs to the requesting customer and the amount matches `finalPrice.totalAmount`. On success: `Payment.status = 'paid'`, `razorpayPaymentId`, `paidAt`, `method`; Booking `paymentStatus = 'paid'`; customer notification; `payment:updated` to customer and `role:admin`.
6. Idempotency: verifying an already-paid payment returns `200` with the current state. Failed/abandoned checkout leaves the payment `created`; the customer can retry with the same order.

**Step 6 — Review (post-completion)**

1. Customer calls `POST /api/reviews { bookingId, rating, comment }`.
2. Server requires: booking belongs to customer, `status === 'Completed'`, and no existing review for that booking (`unique` index on `booking`).
3. Review is inserted; `Driver.ratingAvg` / `ratingCount` are recomputed from visible (`isHidden: false`) reviews via an aggregation; driver gets a `notification:new` event.

### 4.5 Server-Side Price Calculation

All calculation lives in `server/src/utils/priceCalculator.js` (`calculateChargingPrice`); nothing is ever accepted from the client. Phase 7 implements the estimate path below with the seeded active `charging` Pricing list; booking persistence (Phase 9) reuses the same calculator and stores its breakdown as a snapshot.

**Charging estimate** (Phase 7 — `POST /api/bookings/estimate`, saves nothing):

```
requiredKwh  = batteryCapacityKwh × (targetPercent − currentPercent) / 100   // both % validated 0–100, target > current
chargingCost = round2(requiredKwh × perKwhRate)
chargeableKm = max(0, distanceKm − freeKm)
distanceFee  = chargeableKm × perKmRate        // distanceKm defaults to 0: no van is assigned yet
surcharge    = emergency ? emergencySurcharge : 0
subtotal     = baseFee + chargingCost + distanceFee + surcharge
gstAmount    = round2(subtotal × gstPercent / 100)
totalAmount  = round2(subtotal + gstAmount)
```

In the Phase 7 estimate flow `distanceKm` is `0` (the client sends it explicitly as `0`; the endpoint accepts 0–1000 for API clients). The breakdown returned includes `requiredKwh, chargingCost, distanceKm, chargeableKm, baseFee, perKwhRate, perKmRate, distanceFee, emergencySurcharge, subtotal, gstPercent, gstAmount, totalAmount, currency` plus the vehicle summary, `pricingId`, `serviceType` (`standard`|`emergency`, the booking urgency — not `Pricing.serviceType`) and `saved: false`. Any price fields sent by the client are ignored; battery capacity always comes from the saved vehicle.

**Charging booking (planned, Phase 9)** — same formula, with the estimate's `requiredKwh` replaced by `requestedKwh` at creation and `deliveredKwh` at completion; `distanceFee` stays `0` until a van is assigned, then uses the Haversine van→customer distance:

```
energyFee   = billedKwh × perKwhRate          // billedKwh: requestedKwh (estimate) or deliveredKwh (final)
chargeableKm = max(0, distanceKm − freeKm)
distanceFee = chargeableKm × perKmRate        // 0 until a van is assigned
subtotal    = baseFee + energyFee + distanceFee + (emergency ? emergencySurcharge : 0)
gstAmount   = round2(subtotal × gstPercent / 100)
totalAmount = round2(subtotal + gstAmount)
```

**Roadside assistance (planned, with `Pricing` of `serviceType: 'roadside'`)**:

```
issueFee    = issueTypeFees[issueType]        // flatTire, towing, batteryJump, other
chargeableKm = max(0, distanceKm − freeKm)
distanceFee = chargeableKm × perKmRate
subtotal    = baseFee + issueFee + distanceFee
gstAmount   = round2(subtotal × gstPercent / 100)
totalAmount = round2(subtotal + gstAmount)
```

- `priceBreakdown` stored on the booking at creation (Phase 8): `{ requiredKwh, baseFee, perKwhRate, chargingCost, distanceKm, chargeableKm, freeKm, perKmRate, distanceFee, emergencySurcharge, subtotal, gstPercent, gstAmount, totalAmount, currency }`, plus denormalised `totalAmount`. The Phase 7 estimate returns the equivalent breakdown without storing it. Planned roadside snapshots add `issueFee` (`0` for charging).
- Money is stored as **INR rupees** rounded to 2 decimals (`round2`). Conversion to paise happens only when calling Razorpay (`× 100`).
- `estimatedPrice` is set at creation (no distance), refreshed at acceptance (distance known), and shown to the user as an **estimate**. `finalPrice` is fixed at completion and is the only amount used for payment.
- `distanceKm` is the **straight-line (Haversine)** distance from the van's last known location at acceptance to the customer's pin — not road distance. There is no ETA calculation.
- Price snapshots are stored on the booking/request, so editing a `Pricing` list later never changes historical totals.

**Worked example**

| Item | Value |
|---|---|
| Seeded active charging pricing (Phase 7) | baseFee ₹49, perKwhRate ₹18, perKmRate ₹12, freeKm 5, emergencySurcharge ₹150, gstPercent 18 (`npm run seed:pricing`) |
| Phase 7 estimate: 40.5 kWh battery, 20% → 80%, standard, distance 0 | required 24.3 kWh → 49 + (24.3 × 18 = 437.40) + 0 = ₹486.40 → GST ₹87.55 → **₹573.95** |
| Phase 7 estimate: same, emergency | 486.40 + 150 = ₹636.40 → GST ₹114.55 → **₹750.95** |
| Phase 7 estimate: same, distanceKm 9 (API only) | chargeable 4 km → fee ₹48 → subtotal ₹534.40 → GST ₹96.19 → **₹630.59** |
| Planned Phase 9 example: 10 kWh requested; van 9 km at acceptance; 11.2 kWh delivered | Estimate ₹270.22 → refreshed ₹326.86 → final ₹352.35 (same rates, `requestedKwh`/`deliveredKwh` inputs) |

### 4.6 Cancellation and Assistance Notes

- **Cancellation:** `POST /api/bookings/:id/cancel { reason }` (or `/api/assistance/:id/cancel`). Customer owner may cancel in `Pending`, `Accepted`, `On The Way`, `Arrived`; admin may cancel any of those statuses too. Once `Charging` has started the customer cannot cancel (admin also cannot cancel `Charging`/`Completed`). No cancellation fee is charged in v1. If a driver and van were reserved they are released; `cancellation` records who/when/why; both parties are notified; `booking:updated` is emitted.
- **Assistance requests** use the same accept/assign/status/cancel/payment machinery with statuses `Pending → Accepted → On The Way → Arrived → Completed` (no `Charging`) and `paymentStatus` handled identically.
- **Unpaid completed jobs:** if the customer never pays, the booking stays `Completed` + `unpaid`. There is no automated collection; admins can see it via `GET /api/bookings?paymentStatus=unpaid` and `GET /api/payments`.

---

## 5. MongoDB Models and Relationships

The full design uses ten collections: `users`, `vehicles`, `drivers`, `servicevans`, `pricings`, `bookings`, `assistancerequests`, `payments`, `reviews`, `notifications`. Model files live in `server/src/models/` and are named in PascalCase (`User.js`, `Vehicle.js`, `Driver.js`, `ServiceVan.js`, `Pricing.js`, `Booking.js`, `AssistanceRequest.js`, `Payment.js`, `Review.js`, `Notification.js`). **After Phase 9 `users`, `vehicles`, `drivers`, `servicevans`, `pricings`, `bookings`, `reviews`, `notifications` and `complaints` are implemented**; the remaining full-design models (`assistancerequests`, `payments`) are added in the phases that use them. The ER diagram and model details below describe the complete target schema, with current differences noted under `User`, `Vehicle`, `Driver`, `ServiceVan`, `Pricing` and `Booking`.

### 5.1 Conventions

- **Timestamps:** every schema uses `{ timestamps: true }` (`createdAt`, `updatedAt`); omitted from the diagram for readability.
- **IDs:** MongoDB ObjectIds. Human-readable reference numbers: `bookingNumber` (`BK-YYYYMMDD-XXXX`), `requestNumber` (`AR-YYYYMMDD-XXXX`), `vanCode` (`VAN-01`).
- **GeoJSON:** every `location` / `currentLocation` is `{ type: 'Point', coordinates: [longitude, latitude] }` — longitude first. `2dsphere` index on each location field.
- **Enums** are enforced in Mongoose (`enum: [...]`) and stored exactly as written (booking statuses keep the exact strings from `AGENTS.md`).
- **Money:** `Number` in INR rupees, 2 decimals, converted to paise only for Razorpay.
- **Subdocuments** (marked `object` in the ER diagram) have `_id: false` and are not separate collections: `estimatedPrice`, `finalPrice`, `statusHistory[]`, `cancellation`, `refund`, `issueTypeFees`.
- **Soft delete / hiding:** `User.isActive`, `Vehicle.isActive`, `ServiceVan.isActive`, `Review.isHidden`. `Notification` and `Payment` are never hard-deleted.
- **Uniqueness with optional refs:** `unique: true, sparse: true` on `Payment.booking`, `Payment.assistanceRequest`, `ServiceVan.assignedDriver`.
- **Snapshots:** bookings/assistance keep `estimatedPrice` and `finalPrice`; price-list changes never rewrite history.

### 5.2 Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ VEHICLE : "owns"
    USER ||--o| DRIVER : "has driver profile"
    USER ||--o{ BOOKING : "places as customer"
    USER ||--o{ ASSISTANCEREQUEST : "creates as customer"
    USER ||--o{ PAYMENT : "pays"
    USER ||--o{ REVIEW : "writes as customer"
    USER ||--o{ NOTIFICATION : "receives"
    USER ||--o{ PRICING : "manages as admin"
    DRIVER ||--o{ BOOKING : "serves"
    DRIVER ||--o{ ASSISTANCEREQUEST : "serves"
    DRIVER ||--o{ REVIEW : "receives"
    DRIVER ||--o| SERVICEVAN : "is assigned"
    SERVICEVAN ||--o{ BOOKING : "is used for"
    SERVICEVAN ||--o{ ASSISTANCEREQUEST : "is used for"
    VEHICLE ||--o{ BOOKING : "is charged in"
    VEHICLE ||--o{ ASSISTANCEREQUEST : "is involved in"
    BOOKING ||--o| PAYMENT : "is paid by"
    ASSISTANCEREQUEST ||--o| PAYMENT : "is paid by"
    BOOKING ||--o| REVIEW : "is reviewed by"
    PRICING ||--o{ BOOKING : "prices"
    PRICING ||--o{ ASSISTANCEREQUEST : "prices"

    USER {
        objectId id PK "_id"
        string name "2-60 chars"
        string email UK "lowercase, unique"
        string phone UK "normalized, unique"
        string passwordHash "bcrypt hash, select false"
        string role "customer, driver, admin"
        boolean isActive "default true"
        Date lastLoginAt "optional"
    }

    VEHICLE {
        objectId id PK "_id"
        objectId owner FK "User"
        string make
        string model
        number year "optional"
        string registrationNumber UK "uppercase"
        number batteryCapacityKwh "min 1"
        string connectorType "Type2, CCS2, CHAdeMO, 15A Socket"
        boolean isDefault "default false"
        boolean isActive "default true, soft delete"
    }

    DRIVER {
        objectId id PK "_id"
        objectId user FK "User, unique, 1-to-1"
        string licenseNumber UK "uppercase"
        Date licenseExpiry
        string verificationStatus "pending, approved, rejected, suspended"
        string status "offline, available, busy"
        Point currentLocation "GeoJSON, optional, 2dsphere"
        number ratingAvg "default 0, 0-5"
        number ratingCount "default 0"
        number completedBookings "default 0"
    }

    SERVICEVAN {
        objectId id PK "_id"
        string vanCode UK "e.g. VAN-01"
        string registrationNumber UK
        string model "e.g. Tata Ace EV"
        number batteryCapacityKwh "min 1, on-board energy"
        string[] connectorTypes "at least one supported connector"
        string status "idle, on_trip, maintenance, offline"
        objectId assignedDriver FK "Driver, unique sparse, optional"
        Point currentLocation "GeoJSON, optional, 2dsphere"
        Date lastLocationAt "optional"
        boolean isActive "default true, soft delete"
        string notes "optional"
    }

    PRICING {
        objectId id PK "_id"
        string name
        string serviceType "charging, roadside"
        string currency "INR"
        number baseFee "min 0"
        number perKwhRate "charging only"
        number perKmRate "min 0"
        number freeKm "included km, min 0"
        object issueTypeFees "later: roadside flatTire, towing, batteryJump, other"
        number emergencySurcharge "flat, before GST"
        number gstPercent "0-100"
        boolean isActive "one active per serviceType"
        Date effectiveFrom "later: default now"
        objectId createdBy FK "later: User admin"
        objectId updatedBy FK "later: User admin"
    }

    BOOKING {
        objectId id PK "_id"
        string bookingNumber UK "BK-YYYYMMDD-XXXX"
        objectId customer FK "User"
        objectId vehicle FK "Vehicle"
        objectId driver FK "Driver, null while Pending"
        objectId serviceVan FK "ServiceVan, null while Pending"
        string status "Pending, Accepted, On The Way, Arrived, Charging, Completed, Cancelled"
        Point location "GeoJSON plus address field"
        string address "human-readable address"
        string connectorType "required connector"
        number requestedKwh "1-200, customer estimate"
        number deliveredKwh "0.1-200, required at Completed"
        number distanceKm "Haversine km, set on accept"
        objectId pricing FK "Pricing used for all calculations"
        object estimatedPrice "PriceBreakdown at creation and acceptance"
        object finalPrice "PriceBreakdown fixed at Completed"
        string paymentStatus "unpaid, paid, refunded"
        objectId payment FK "Payment, set when order created"
        object statusHistory "array of status, changedAt, changedBy, note"
        object cancellation "cancelledBy, reason, cancelledAt"
    }

    ASSISTANCEREQUEST {
        objectId id PK "_id"
        string requestNumber UK "AR-YYYYMMDD-XXXX"
        objectId customer FK "User"
        objectId vehicle FK "Vehicle, optional"
        string issueType "flatTire, towing, batteryJump, other"
        string description "5-500 chars"
        Point location "GeoJSON plus address field"
        string address "human-readable address"
        string status "Pending, Accepted, On The Way, Arrived, Completed, Cancelled"
        objectId driver FK "Driver, null until accepted or assigned"
        objectId serviceVan FK "ServiceVan, null until accepted or assigned"
        number distanceKm "Haversine km, set on accept"
        objectId pricing FK "Pricing roadside list"
        object estimatedPrice "PriceBreakdown"
        object finalPrice "PriceBreakdown fixed at Completed"
        string paymentStatus "unpaid, paid, refunded"
        objectId payment FK "Payment, set when order created"
        object statusHistory "array of status, changedAt, changedBy, note"
        object cancellation "cancelledBy, reason, cancelledAt"
    }

    PAYMENT {
        objectId id PK "_id"
        objectId customer FK "User"
        objectId booking FK "Booking, unique sparse, optional"
        objectId assistanceRequest FK "AssistanceRequest, unique sparse, optional"
        number amount "INR rupees, from finalPrice.totalAmount"
        string currency "INR"
        string gateway "razorpay"
        string razorpayOrderId UK "unique"
        string razorpayPaymentId "optional, set on verify"
        string status "created, paid, failed, refunded"
        string method "optional, from Razorpay payment entity"
        Date paidAt "optional"
        object refund "refundId, amount, reason, refundedAt, refundedBy"
    }

    REVIEW {
        objectId id PK "_id"
        objectId booking FK "Booking, unique, 1-to-1"
        objectId customer FK "User"
        objectId driver FK "Driver"
        number rating "integer 1-5"
        string comment "optional, max 500 chars"
        boolean isHidden "default false, admin moderation"
    }

    NOTIFICATION {
        objectId id PK "_id"
        objectId recipient FK "User"
        string type "booking, assistance, payment, account, system"
        string title "max 80 chars"
        string message "max 200 chars"
        object data "optional, e.g. bookingId"
        string link "optional frontend route"
        boolean isRead "default false"
        Date readAt "optional"
    }
```

**Cardinality summary**

| Relationship | Type | Notes |
|---|---|---|
| User → Vehicle | 1 : N | `Vehicle.owner`; inactive vehicles stay for history |
| User ↔ Driver | 1 : 0..1 | `Driver.user` unique; created when registering with `role: 'driver'` |
| Driver ↔ ServiceVan | 1 : 0..1 (active) | `ServiceVan.assignedDriver` unique sparse; one van per driver |
| User → Booking | 1 : N | `Booking.customer` |
| Driver → Booking | 1 : N | `Booking.driver` set on accept/assign |
| ServiceVan → Booking | 1 : N | `Booking.serviceVan` set on accept/assign |
| Vehicle → Booking | 1 : N | `Booking.vehicle` |
| Pricing → Booking / AssistanceRequest | 1 : N | Every job stores the price list it used |
| Booking / AssistanceRequest → Payment | 1 : 0..1 | Exactly one of `Payment.booking` or `Payment.assistanceRequest` is set (custom validator); one Payment document per job |
| Booking → Review | 1 : 0..1 | `Review.booking` unique |
| Driver → Review | 1 : N | Aggregated into `ratingAvg`, `ratingCount` |
| User → Notification | 1 : N | recipient |

### 5.3 Shared Subdocument: `PriceBreakdown` (`_id: false`)

| Field | Type | Notes |
|---|---|---|
| `baseFee` | Number | Snapshot of `Pricing.baseFee` |
| `energyFee` | Number | `billedKwh × perKwhRate` (0 for roadside) |
| `issueFee` | Number | `issueTypeFees[issueType]` (0 for charging) |
| `distanceFee` | Number | `max(0, distanceKm − freeKm) × perKmRate` |
| `emergencySurcharge` | Number | Snapshot of `Pricing.emergencySurcharge` when emergency service, else `0` |
| `subtotal` | Number | `baseFee + energyFee + issueFee + distanceFee + emergencySurcharge` |
| `gstPercent` | Number | Snapshot of `Pricing.gstPercent` |
| `gstAmount` | Number | `round2(subtotal × gstPercent / 100)` |
| `totalAmount` | Number | `round2(subtotal + gstAmount)` |
| `currency` | String | `'INR'` |

`statusHistory` entry: `{ status: String (enum), changedAt: Date (default now), changedBy: ObjectId ref User, note: String (optional, max 200) }`.
`cancellation`: `{ cancelledBy: ObjectId ref User, reason: String (2-200), cancelledAt: Date }`.
`refund`: `{ refundId: String, amount: Number, reason: String, refundedAt: Date, refundedBy: ObjectId ref User }`.

### 5.4 Model Details

#### User (`users`)

| Field | Type | Required | Validation / notes |
|---|---|---|---|
| `name` | String | Yes | trim, 2–60 chars |
| `email` | String | Yes | unique, lowercase, trim, valid email format |
| `phone` | String | Yes | unique, 10–15 digits, stored normalized (e.g. `+919876543210`) |
| `passwordHash` | String | Yes | bcrypt (12 rounds) via pre-save hook; `select: false`; never in any response |
| `role` | String enum | Yes | `customer` (default), `driver`, `admin`; public register always stores `customer` and rejects a supplied role other than `customer` (`422`) |
| `isActive` | Boolean | Yes | default `true`; deactivated users cannot log in (`403 ACCOUNT_INACTIVE`) and existing tokens are rejected on their next protected request (`401 ACCOUNT_INACTIVE`) |
| `lastLoginAt` | Date | No | default `null`; updated on successful login |
| `createdAt` / `updatedAt` | Date | Auto | Mongoose `timestamps: true` |

Methods: `comparePassword(plain)` using `bcrypt.compare`. `toJSON` transform removes `passwordHash`, `__v`; controllers additionally build responses with `toPublicUser` (`server/src/utils/publicUser.js`), an explicit public-field list used by the auth and user controllers — so responses are always `{ id, name, email, phone, role, isActive, lastLoginAt, createdAt, updatedAt }`. `avatarUrl`, email changing and password reset are not part of the model yet (later phases).

#### Vehicle (`vehicles`)

| Field | Type | Required | Validation / notes |
|---|---|---|---|
| `owner` | ObjectId ref User | Yes | index; set from `req.user._id`, never from body (sending `owner`/`isActive` is rejected `422`) |
| `vehicleType` | String enum | Yes | `car`, `bike`, `scooter`, `auto` |
| `brand` | String | Yes | trim, 2–40 chars (called "make" in the UI copy of earlier drafts) |
| `model` | String | Yes | trim, 1–40 chars |
| `batteryCapacityKwh` | Number | Yes | min 0.5, max 300 |
| `connectorType` | String enum | Yes | `CCS2`, `Type2`, `CHAdeMO`, `GB-T`, `Bharat DC-001`, `other` |
| `plateNumber` | String | Yes | normalized uppercase without spaces/dashes (`MH12AB1234`), 6–15 letters/digits; unique among **active** vehicles (partial index, so a soft-deleted plate can be reused) |
| `isDefault` | Boolean | Yes | default `false`; first active vehicle becomes default automatically; `PATCH /:id/default` (or create/update with `isDefault: true`) unsets siblings; deleting the default promotes the newest remaining active vehicle |
| `isActive` | Boolean | Yes | default `true`; `DELETE /:id` soft-deletes; inactive vehicles are hidden and cannot be booked |

**Implemented in Phase 9** (`server/src/models/Driver.js`).

| Field | Type | Required | Validation / notes |
|---|---|---|---|
| `user` | ObjectId ref User | Yes | unique (1-to-1 with a `role: 'driver'` user) |
| `licenseNumber` | String | Yes | unique; normalized uppercase without spaces/dashes (`utils/licenseNumber.js`), 5–30 letters/digits |
| `status` | String enum | Yes | `online`, `offline` (default `offline`); the driver toggles it via `PATCH /me/status`. A future `busy` state is derived from active bookings, not toggled manually |
| `isApproved` | Boolean | Yes | default `false`; required to go `online` (seed script approves its test driver; admin approval screen later) |
| `currentLocation` | Object | No | `{ lat (−90..90), lng (−180..180), updatedAt }`; saved when coordinates are sent with a status toggle (plain object in Phase 9, not GeoJSON yet) |
| `totalEarnings` | Number | Yes | default `0`, min 0; stored counter maintained when bookings complete in a later phase. The earnings endpoint also computes daily/total live from `Completed` bookings |
| `licenseExpiry`, `verificationStatus`, `ratingAvg`, `ratingCount`, `completedBookings` | — | Later | full-design fields arriving with admin driver management / ratings aggregation |

Rules: a driver cannot go `online` unless `isApproved` and an active van is assigned and not `maintenance`/`busy`. Editing licence/approval is admin-only (no endpoint yet), so the Phase 9 profile page is read-only.

**Implemented in Phase 9 (seed-created)** (`server/src/models/ServiceVan.js`); admin CRUD arrives later.

| Field | Type | Required | Validation / notes |
|---|---|---|---|
| `vanNumber` | String | Yes | unique; normalized uppercase, 3–20 letters/digits/dashes (e.g. `VAN-001`) via `utils/vanNumber.js` |
| `batteryCapacityKwh` | Number | Yes | 0.5–500; on-board energy available for customer charging |
| `connectorTypes` | [String] | Yes | non-empty subset of the connector enum values |
| `assignedDriver` | ObjectId ref Driver | No | unique sparse; one van per driver (seed enforces it) |
| `status` | String enum | Yes | `available` (default), `busy`, `maintenance` |
| `isActive` | Boolean | Yes | default `true`; inactive vans do not count as assigned for going online |
| `model`, `registrationNumber`, `currentLocation`, `lastLocationAt`, `notes` | — | Later | full-design fields with admin van management / live tracking |

#### Pricing (`pricings`)

| Field | Type | Required | Validation / notes |
|---|---|---|---|
**Implemented in Phase 7** (`server/src/models/Pricing.js`); fields marked "later" arrive with admin pricing management / roadside pricing.

| Field | Type | Required | Validation / notes |
|---|---|---|---|
| `name` | String | Yes | trim, 3–80 chars; default `"Standard charging"` |
| `serviceType` | String enum | Yes | `charging` (default), `roadside`; indexed with `isActive` |
| `currency` | String | Yes | default `INR` (only `INR` supported) |
| `baseFee` | Number | Yes | min 0 |
| `perKwhRate` | Number | Yes | min 0; used for `charging` only (`0` for future roadside lists) |
| `perKmRate` | Number | Yes | min 0; applied to `max(0, distanceKm − freeKm)` |
| `freeKm` | Number | Yes | min 0, default 5 |
| `emergencySurcharge` | Number | Yes | min 0, default 0; flat amount added before GST for emergency service |
| `issueTypeFees` | Object | Later | `{ flatTire, towing, batteryJump, other }` — arrives with roadside pricing |
| `gstPercent` | Number | Yes | min 0, max 100 |
| `isActive` | Boolean | Yes | default `false`; the seed activates the default list and deactivates other active lists of the same `serviceType`. Admin activation endpoints are planned |
| `effectiveFrom` | Date | Later | default `Date.now` |
| `createdBy` / `updatedBy` | ObjectId ref User | Later | admin user id, with admin pricing CRUD |

Seed default (`npm run seed:pricing`, idempotent): `"Standard charging"`, `charging`, baseFee 49, perKwhRate 18, perKmRate 12, freeKm 5, emergencySurcharge 150, gstPercent 18, active — matching the public sample rate card.

Rules: editing a list only affects **future** calculations; existing bookings keep their snapshots. A list that has been used can be deactivated but not deleted (no delete endpoint). Estimates are refused with a clear `400 PRICING_NOT_CONFIGURED` if no active list exists for that service type (dev fix: `npm run seed:pricing`).

**Implemented in Phase 8** (`server/src/models/Booking.js`). Differences from the full target schema below: location is plain `{lat,lng,address}` (not GeoJSON yet), `driver` refs `User` and stays `null` until assignment exists (Driver profiles themselves arrived in Phase 9), the snapshot is `priceBreakdown` + `totalAmount`, and there is no `bookingNumber`/`serviceVan`/`finalPrice`/`payment` yet — those arrive with the lifecycle/payment phases.

| Field | Type | Required | Validation / notes |
|---|---|---|---|
| `customer` | ObjectId ref User | Yes | index; from `req.user._id` |
| `vehicle` | ObjectId ref Vehicle | Yes | must be owned by `customer` and `isActive` at creation |
| `driver` | ObjectId ref User | No | `null` until accepted/assigned in the driver phase |
| `serviceType` | String enum | Yes | `standard` (default), `emergency` — booking urgency, distinct from `Pricing.serviceType` |
| `currentBattery` / `targetBattery` | Number | Yes | each 0–100; target > current enforced by route validation |
| `requiredKwh` | Number | Yes | server-calculated `(target − current)% × batteryCapacityKwh` |
| `connectorType` | String enum | Yes | snapshot of the vehicle's connector at creation |
| `location` | Object | Yes | `{ lat (−90..90, required), lng (−180..180, required), address (trim, ≤200, optional) }` |
| `priceBreakdown` | PriceBreakdown snapshot | Yes | server-calculated at creation with `distanceKm: 0`; never taken from the client |
| `totalAmount` | Number | Yes | denormalised `priceBreakdown.totalAmount` |
| `pricing` | ObjectId ref Pricing | Yes | active `charging` list at creation |
| `status` | String enum | Yes | `Pending` (default), `Accepted`, `On The Way`, `Arrived`, `Charging`, `Completed`, `Cancelled`; indexed |
| `statusHistory` | [StatusHistory] | Yes | starts with the `Pending` entry (`changedAt` + `changedBy`); append-only |
| `cancellation` | Cancellation | Conditional | set when `status === 'Cancelled'` (`cancelledBy, reason ≤200, cancelledAt`) |
| `deliveredKwh` | Number | No | default `null`; 0.1–200 when a later phase completes the booking |
| `paymentStatus` | String enum | Yes | `unpaid` (default), `paid`, `refunded` |
| `bookingNumber`, `serviceVan`, `distanceKm`, `finalPrice`, `payment` | — | Later | full-design fields arriving with driver assignment (distance refresh) and payments |

#### AssistanceRequest (`assistancerequests`)

| Field | Type | Required | Validation / notes |
|---|---|---|---|
| `requestNumber` | String | Yes | unique; `AR-YYYYMMDD-XXXX` |
| `customer` | ObjectId ref User | Yes | from `req.user._id` |
| `vehicle` | ObjectId ref Vehicle | No | optional; if sent, must belong to the customer and be active |
| `issueType` | String enum | Yes | `flatTire`, `towing`, `batteryJump`, `other` |
| `description` | String | Yes | trim, 5–500 chars |
| `location` | GeoJSON Point | Yes | same rules as `Booking.location` |
| `address` | String | Yes | trim, 5–250 chars |
| `status` | String enum | Yes | `Pending` (default), `Accepted`, `On The Way`, `Arrived`, `Completed`, `Cancelled` |
| `driver` / `serviceVan` | ObjectId refs | No | `null` until accepted/assigned |
| `distanceKm` | Number | Yes | default `0`; set at acceptance |
| `pricing` | ObjectId ref Pricing | Yes | active `roadside` list at creation |
| `estimatedPrice` | PriceBreakdown | Yes | set at creation and refreshed at acceptance (distance fee added) |
| `finalPrice` | PriceBreakdown | Conditional | required at `Completed` |
| `paymentStatus` | String enum | Yes | `unpaid` (default), `paid`, `refunded` |
| `payment` | ObjectId ref Payment | No | set when order is created |
| `statusHistory` | [StatusHistory] | Yes | append-only |
| `cancellation` | Cancellation | Conditional | required when `Cancelled` |

#### Payment (`payments`)

| Field | Type | Required | Validation / notes |
|---|---|---|---|
| `customer` | ObjectId ref User | Yes | owner of the job; index |
| `booking` | ObjectId ref Booking | Conditional | unique sparse; set for charging bookings |
| `assistanceRequest` | ObjectId ref AssistanceRequest | Conditional | unique sparse; set for roadside requests |
| `amount` | Number | Yes | min 0.01; copied from the job's `finalPrice.totalAmount` server-side |
| `currency` | String | Yes | default `INR` |
| `gateway` | String enum | Yes | `razorpay` only |
| `razorpayOrderId` | String | Yes | unique |
| `razorpayPaymentId` | String | No | set after successful verification |
| `status` | String enum | Yes | `created` (default), `paid`, `failed`, `refunded` |
| `method` | String | No | e.g. `card`, `upi`, read from Razorpay payment entity at verify |
| `paidAt` | Date | No | set at verify |
| `refund` | Refund | No | `{ refundId, amount, reason, refundedAt, refundedBy }` |

Rules: schema-level validator requires **exactly one** of `booking` / `assistanceRequest`. One payment document per job: retrying `create-order` on a `created` payment returns the existing order; `failed` payments are reused with a new order id. Partial refunds are not supported (full refund only).

#### Review (`reviews`)

| Field | Type | Required | Validation / notes |
|---|---|---|---|
| `booking` | ObjectId ref Booking | Yes | unique (one review per booking) |
| `customer` | ObjectId ref User | Yes | must be `booking.customer` (enforced in the controller; others get `404`) |
| `driver` | ObjectId ref User | No | Phase 8: snapshot of `booking.driver` (a User ref), `null` until driver assignment exists; indexed |
| `rating` | Number | Yes | integer 1–5 |
| `comment` | String | No | max 500 chars; trimmed; default `''` |
| `isHidden` | Boolean | Yes | default `false`; hidden reviews are excluded from public lists and rating aggregates (admin moderation later) |

Rules: creation allowed only when `booking.status === 'Completed'` and the reviewer is the booking's customer (`400 BOOKING_NOT_COMPLETED` for the owner before completion; duplicate → `409`). Driver `ratingAvg` / `ratingCount` aggregation arrives with driver profiles (Phase 10).

#### Notification (`notifications`)

| Field | Type | Required | Validation / notes |
|---|---|---|---|
| `recipient` | ObjectId ref User | Yes | index with `createdAt` desc |
| `type` | String enum | Yes | `booking`, `assistance`, `payment`, `account`, `system` |
| `title` | String | Yes | max 80 chars |
| `message` | String | Yes | max 200 chars |
| `data` | Mixed | No | tiny object, e.g. `{ bookingId }` |
| `link` | String | No | frontend route, e.g. `/customer/bookings/<id>` |
| `isRead` | Boolean | Yes | default `false` |
| `readAt` | Date | No | set when marked read |

Created through `utils/notify.js` (`createNotification({ recipient, type, title, message, data, link })`, best-effort — failures are logged, never fail the main request; `notifyAdmins` fans out to active admins). Phase 8 saves documents only; the `notification:new` Socket.IO emit to `user:<recipientId>` arrives with the realtime phase. `GET /api/notifications` lists the recipient's own notifications.

#### Complaint (`complaints`, Phase 8)

| Field | Type | Required | Validation / notes |
|---|---|---|---|
| `user` | ObjectId ref User | Yes | index; from `req.user._id` |
| `booking` | ObjectId ref Booking | No | must belong to `user` when sent (else `404`); default `null` |
| `category` | String enum | Yes | `booking`, `pricing`, `vehicle`, `account`, `payment`, `other` |
| `message` | String | Yes | trim, 10–1000 chars |
| `status` | String enum | Yes | `open` (default), `in_progress`, `resolved`, `closed`; triaged in the admin phase |

Created by customers via `POST /api/complaints` (Help & Support page); all active admins are notified in-app.

### 5.5 Index Summary

| Collection | Index | Reason |
|---|---|---|
| `users` | `email` unique, `phone` unique | login / duplicate prevention |
| `drivers` | `user` unique, `licenseNumber` unique, `status` | one profile per driver login, licence uniqueness, availability queries (verification/geo indexes arrive later) |
| `servicevans` | `vanNumber` unique, `assignedDriver` unique sparse, `status` | van uniqueness, one van per driver, readiness queries |
| `vehicles` | `owner + isActive`, `plateNumber` unique (partial: active only) | own-vehicle listing, plate uniqueness without blocking reuse after soft delete |
| `pricings` | `serviceType + isActive` | fetch active price list quickly |
| `bookings` | `customer + status + createdAt`, `status + createdAt` | history lists/filters, future pool queries (`bookingNumber` unique + GeoJSON 2dsphere arrive with driver assignment) |
| `reviews` | `booking` unique, `customer`, `driver` | one review per booking, my-reviews list |
| `notifications` | `recipient + createdAt` | own-notification listing |
| `complaints` | `user`, `status` | submitter history, admin triage |
| `assistancerequests` | `requestNumber` unique, `status + createdAt`, `customer + createdAt`, `driver + status`, `location` 2dsphere | same as bookings |
| `payments` | `razorpayOrderId` unique, `booking` unique sparse, `assistanceRequest` unique sparse, `customer + createdAt`, `status` | one payment per job, lookups |
| `reviews` | `booking` unique, `driver + isHidden` | one review per booking, rating aggregation |
| `notifications` | `recipient + createdAt`, `recipient + isRead` | inbox queries, unread count |

---

## 6. REST API Endpoints

- **Base URL:** `${VITE_API_URL}` → default `http://localhost:5000/api`
- **Auth header:** `Authorization: Bearer <JWT>` on everything except **Public** routes.
- **Access column:** `Public` = no token; `Auth` = any logged-in user; otherwise the listed role. "Own" / "assigned" ownership is verified in the controller — a wrong owner gets `403` (vehicle endpoints answer `404` instead, so another customer's vehicle looks identical to a missing one).
- **Pagination:** list endpoints accept `page` (default 1) and `limit` (default 10, max 50) and return `{ items, page, limit, total, totalPages }` in `data`.
- **Common status codes:** `200` OK, `201` created, `400` bad request / illegal state / malformed JSON, `401` missing or invalid token / wrong login credentials, `403` wrong role, not the owner, or deactivated account on login, `404` not found, `409` conflict (duplicate email/phone, already accepted, van in use), `422` validation errors (`errors: [{ field, message }]`), `429` rate limited (`code: 'RATE_LIMITED'`), `500` server error.
- **Envelopes:** success `{ success: true, message?, data }`, error `{ success: false, message, errors?: [{ field, message }], code? }`.

### 6.1 Auth — `/api/auth` (Phase 4 — Done)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public + `registerLimiter` (20/hour/IP) | Body: `name` (2–60 chars), `email` (valid, trimmed, lowercased), `phone` (normalized; 10–15 digits with optional `+`), `password` (8–72 chars). Creates a `User` with bcrypt-hashed password and `role: 'customer'`; an optional `role` in the body must be `'customer'` or the request fails with `422`. Duplicate email/phone → `409 ACCOUNT_EXISTS` with `errors: [{ field, message }]`. Returns `201` with `{ success: true, message, data: { token, user } }`. |
| POST | `/api/auth/login` | Public + `loginLimiter` (10 failed attempts / 15 min / IP; successful logins skipped) | Body: `email, password`. Email is trimmed/lowercased. Unknown email and wrong password return the same `401 INVALID_CREDENTIALS` (`Invalid email or password.`) so accounts cannot be enumerated. Deactivated account → `403 ACCOUNT_INACTIVE`. On success updates `lastLoginAt` and returns `200` with `{ success: true, message, data: { token, user } }`. Too many failures → `429 RATE_LIMITED` with `RateLimit-*` headers. |
| GET | `/api/auth/me` | Auth (`protect`) | Returns `200` with `{ success: true, data: { user } }`. Missing header, non-Bearer scheme, bad/expired token, deleted account or deactivated account → `401` (`UNAUTHORIZED`, `INVALID_TOKEN` or `ACCOUNT_INACTIVE`). |

`user` is always `{ id, name, email, phone, role, isActive, lastLoginAt, createdAt, updatedAt }` — `passwordHash` is never included.

**Planned for later phases (not implemented yet):** driver profile summary in `user`, and password reset/email verification (no mail/SMS provider in the stack). Password change itself is live under `/api/users/change-password` (Phase 5, section 6.2).

### 6.2 Users — `/api/users` (Phase 5 — profile + password live)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| PUT | `/api/users/profile` | Auth (`protect`) | Body: `name` (2–60 chars, trimmed) and `phone` (normalized; 10–15 digits with optional `+`). Updates only the logged-in user's own record; `email`, `role`, `isActive`, `password` and `passwordHash` are read-only — sending any of them returns `422` `VALIDATION_ERROR` with `"You can only update your name and phone number."` A phone already used by another account → `409 DUPLICATE_VALUE` with `errors: [{ field: 'phone', message: 'An account with this phone number already exists.' }]` (the unique index still guards races). Returns `200 { success: true, message: 'Profile updated successfully.', data: { user } }`. |
| PUT | `/api/users/change-password` | Auth (`protect`) | Body: `currentPassword` (required) and `newPassword` (8–72 chars, must be different from `currentPassword` → `422`). The controller reloads the user with `passwordHash`, verifies `currentPassword` with bcrypt; a wrong current password returns `400 CURRENT_PASSWORD_INCORRECT` with `errors: [{ field: 'currentPassword', message: 'Your current password is incorrect.' }]` — deliberately **not** `401` so the browser's Axios interceptor does not log the user out. Success assigns the new plain password, the `User` pre-save hook hashes it with bcrypt (12 rounds), and the route returns `200 { success: true, message }`. Existing JWTs stay valid until expiry (stateless JWT, no revocation list — documented in section 10). |

**Planned for a later phase — admin user management (not implemented yet):**

- `GET /api/users` (Admin) — list/filter users: `role`, `isActive`, `search` (name/email/phone).
- `GET /api/users/:id` (Admin) — user details (+ driver profile if driver).
- `PATCH /api/users/:id/status` (Admin) — body `{ isActive }`. Cannot deactivate self or the last active admin. Disabled users are rejected by auth middleware and sockets.

### 6.3 Vehicles — `/api/vehicles` (Phase 6 — Done, customer only)

All vehicle routes run `protect` + `authorize('customer')` (drivers/admins get `403`; no token `401`). Every controller query is scoped to `owner = req.user._id` with `isActive: true`, so another customer's vehicle — like a malformed or nonexistent id — answers `404 VEHICLE_NOT_FOUND` (existence is hidden; there is no IDOR). `owner`/`isActive` in the body are rejected `422`. Responses use `toPublicVehicle` (`id, vehicleType, brand, model, batteryCapacityKwh, connectorType, plateNumber, isDefault, createdAt, updatedAt` — never `owner`/`isActive`/`__v`). Validation (`422`): `vehicleType` ∈ `car|bike|scooter|auto`; `brand` 2–40; `model` 1–40; `batteryCapacityKwh` numeric 0.5–300 (numeric text is accepted and cast); `connectorType` ∈ `CCS2|Type2|CHAdeMO|GB-T|Bharat DC-001|other`; `plateNumber` normalized then 6–15 letters/digits; `isDefault` must be a boolean when sent.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/vehicles` | Customer | List own active vehicles, default first then newest. Returns `{ data: { vehicles } }`. |
| POST | `/api/vehicles` | Customer | Create vehicle; `owner` is taken from the token. Duplicate active plate → `409 DUPLICATE_VALUE` (`plateNumber` field error). First vehicle — or one sent with `isDefault: true` — becomes the only default. `201` with the public vehicle. |
| GET | `/api/vehicles/:id` | Customer (owner) | One own active vehicle, else `404`. |
| PUT | `/api/vehicles/:id` | Customer (owner) | Full update of the editable fields (all required, same validation as POST). Clearing the current default (`isDefault: false` on the default vehicle) → `422` — mark another vehicle default instead. |
| PATCH | `/api/vehicles/:id/default` | Customer (owner) | Mark as default (unsets the others). Returns the updated vehicle. |
| DELETE | `/api/vehicles/:id` | Customer (owner) | Soft delete (`isActive: false`, `isDefault: false`). If it was the default, the newest remaining active vehicle is promoted and returned as `data.defaultVehicleId` (also named in the message). The planned `409` block for vehicles used by an active booking arrives with the bookings phase, which does not exist yet. |

### 6.4 Charging Stations (sample data) — `/api/stations`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/stations` | Public | Query: `lat, lng, radiusKm (default 25), connectorType`. Returns sample stations with `distanceKm` (Haversine), sorted nearest first, and `simulated: true`. |
| GET | `/api/stations/:id` | Public | One sample station (includes `simulated: true` and the `"Sample data"` label). |

Data source: `server/src/utils/sampleStations.js` — a small hardcoded list, clearly labeled simulated in the API and UI. No live availability, pricing or operator affiliation.

### 6.5 Pricing — `/api/pricing` (Phase 7 — active lookup live)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/pricing/active` | Auth (`protect`) | Query: `serviceType=charging` (default) or `roadside`. Returns the active price list used for estimates (`data.pricing`, explicit public fields). No active list → `400 PRICING_NOT_CONFIGURED`; unknown type → `422`. **Live in Phase 7.** |
| GET | `/api/pricing` | Admin | All price lists (filter by `serviceType`, `isActive`). *Planned.* |
| POST | `/api/pricing` | Admin | Create a price list (`name, serviceType, baseFee, perKwhRate, perKmRate, freeKm, emergencySurcharge, gstPercent`; `issueTypeFees` with roadside). `createdBy` / `updatedBy` from token. New lists start inactive unless `isActive: true` is explicitly sent, in which case others of that type are deactivated. *Planned; until then the seed default is created with `npm run seed:pricing`.* |
| GET | `/api/pricing/:id` | Admin | One price list. *Planned.* |
| PUT | `/api/pricing/:id` | Admin | Update rates. Only affects future calculations; existing jobs keep stored price snapshots. *Planned.* |
| PATCH | `/api/pricing/:id/activate` | Admin | Make active for its `serviceType` and deactivate the previous active list of that type. *Planned.* |

### 6.6 Bookings — `/api/bookings` (Phases 7–8 — estimate + persistence live)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/bookings/estimate` | Customer (`protect` + `authorize`) | Body: `{ vehicleId, currentPercent, targetPercent, serviceType?: 'standard' \| 'emergency', distanceKm? }`. Percents are numeric 0–100 (numeric strings cast; `0` valid) with target > current enforced — violations are field-level `422`. The vehicle must be the customer's own active vehicle, else `404 VEHICLE_NOT_FOUND`. Battery capacity comes from the saved vehicle; client-sent price fields are ignored. Returns `200 data.estimate` = full server breakdown (`requiredKwh, chargingCost, distanceKm, chargeableKm, distanceFee, emergencySurcharge, subtotal, gstPercent, gstAmount, totalAmount, currency, pricingId, serviceType, isEmergency, vehicle summary`) with `saved: false`. **Saves nothing — there is no `Booking` document in Phase 7.** No active charging pricing → `400 PRICING_NOT_CONFIGURED`. **Live in Phase 7.** |
| POST | `/api/bookings` | Customer (`protect` + `authorize`) | Body: `{ vehicleId, currentPercent, targetPercent, serviceType?, location: { lat, lng, address? } }`. Same percent validation as estimate plus required pin coordinates (lat −90..90, lng −180..180). **Price is recalculated server-side at `distanceKm: 0`; client-sent price/status/payment/driver fields are ignored.** Creates a `Pending` booking (`driver: null`, `paymentStatus: 'unpaid'`, breakdown snapshot + `totalAmount`, `Pending` history entry), notifies the customer and all active admins, returns `201 data.booking` (public serializer with vehicle summary). **Live in Phase 8.** |
| GET | `/api/bookings/my` | Customer | Own bookings newest first; optional `?status=` (validated enum, else `422`). Each booking carries its vehicle summary and `review` (or `null`). **Live in Phase 8.** |
| GET | `/api/bookings` | Auth (role-scoped) | Customer → own; Driver → assigned; Admin → all. *Planned (Phase 10 lifecycle listing).* |
| GET | `/api/bookings/available` | Driver (approved) | Pending bookings with `driver: null` (customer phone/location hidden). *Planned (Phase 10).* |
| GET | `/api/bookings/:id` | Customer (owner) / assigned Driver (`driver` User ref) / Admin — everyone else `404` | Full booking with vehicle summary, `statusHistory`, stored breakdown and review. **Live in Phase 8** (viewer-tailored contact fields arrive with driver profiles). |
| PUT | `/api/bookings/:id/cancel` | Customer (owner) / Admin; assigned driver `403`, others `404` | Body: `{ reason? ≤200 }`. Only `Pending`/`Accepted` (`409 BOOKING_NOT_CANCELLABLE` otherwise). Sets `Cancelled` + `cancellation` + history entry; notifies customer (and driver when assigned). **Live in Phase 8** (`PUT`, not the originally planned `POST`). |
| POST | `/api/bookings/:id/accept` | Driver (approved, online, compatible available van) | Atomic `Pending → Accepted`; sets driver/van, computes `distanceKm`, refreshes price. `409` if already taken. *Planned (Phase 11).* |
| POST | `/api/bookings/:id/assign` | Admin | Body: `{ driverId, vanId }`. Assigns/reassigns. *Planned (Phase 10).* |
| PATCH | `/api/bookings/:id/status` | Assigned Driver | Body: `{ status, deliveredKwh?, note? }`. Allowed: `On The Way`, `Arrived`, `Charging`, `Completed` (with `deliveredKwh`). *Planned (Phase 10).* |

### 6.7 Payments — `/api/payments`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/payments/create-order` | Customer (owner) | Body: `{ referenceType: 'booking'` or `'assistance'`, `referenceId }`. Job must be `Completed` and `unpaid`. Creates/reuses Razorpay TEST order for `finalPrice.totalAmount`; returns `{ keyId, orderId, amount, currency, paymentId }`. |
| POST | `/api/payments/verify` | Customer (owner) | Body: `{ razorpayOrderId, razorpayPaymentId, razorpaySignature }`. Verifies HMAC signature, ownership, amount. Marks Payment `paid` and job `paymentStatus: 'paid'`. Idempotent. |
| GET | `/api/payments` | Admin | List/filter payments: `status, from, to, customer`. |
| GET | `/api/payments/:id` | Customer (owner) / Admin | One payment. |
| POST | `/api/payments/:id/refund` | Admin | Body: `{ reason }`. Full refund via Razorpay TEST API; sets Payment `refunded` and job `paymentStatus: 'refunded'`. Only for `paid` payments. |

### 6.8 Drivers — `/api/drivers` (Phase 9 — own-panel endpoints live)

All routes below run `protect` + `authorize('driver')` and scope to the token's own profile (`404 DRIVER_NOT_FOUND` when none exists).

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/drivers/me` | Driver | Own profile + user summary + assigned van (`data.driver`). **Live in Phase 9.** |
| PATCH | `/api/drivers/me/status` | Driver | Body: `{ status: 'online' \| 'offline', lat?, lng? }` (coordinates must come as a pair, ranges validated). Going `online` requires `isApproved` (`403 DRIVER_NOT_APPROVED`), an assigned active van (`400 NO_VAN_ASSIGNED`) not in `maintenance`/`busy` (`409 VAN_NOT_AVAILABLE`). Saves `currentLocation` when coordinates are sent. Returns the updated profile. **Live in Phase 9.** |
| GET | `/api/drivers/me/earnings` | Driver | `{ dailyEarnings, totalEarnings, storedTotalEarnings, completedBookings, completedToday }` computed server-side from `Completed` bookings assigned to this driver (completion time from the `Completed` history entry). **Live in Phase 9.** |
| GET | `/api/drivers/me/history` | Driver | Assigned bookings newest first (`?status=` validated filter), with vehicle/review summaries. **Live in Phase 9.** |
| PUT | `/api/drivers/me` | Driver | Update licence fields. *Planned (licence changes are admin-managed for now).* |
| GET | `/api/drivers` | Admin | List/filter drivers. *Planned.* |
| GET | `/api/drivers/:id` | Admin | Driver details + assigned van + recent jobs. *Planned.* |
| PATCH | `/api/drivers/:id/verification` | Admin | Approve/reject/suspend drivers. *Planned (seed script approves its test driver today).* |

### 6.9 Service Vans — `/api/vans` (planned — seed-created only in Phase 9)

No van HTTP endpoints exist yet; `npm run seed:driver` creates/updates the test van and assigns it. Planned admin/driver endpoints:

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/vans/me` | Driver | Van assigned to the logged-in driver (or `null`) — currently included in `GET /api/drivers/me` as `driver.van`. |
| GET | `/api/vans` | Admin | All vans (filter `status`, `isActive`). |
| POST | `/api/vans` | Admin | Create van (`vanNumber, batteryCapacityKwh, connectorTypes`). |
| GET | `/api/vans/:id` | Admin | Van details + assigned driver. |
| PUT | `/api/vans/:id` | Admin | Update van details (not status/assignment). |
| PATCH | `/api/vans/:id/assign-driver` | Admin | Body: `{ driverId }` or `{ driverId: null }`. One van per driver (`409` on conflict). |
| PATCH | `/api/vans/:id/status` | Admin | Body: `{ status: 'available' / 'busy' / 'maintenance' }`. |
| DELETE | `/api/vans/:id` | Admin | Soft delete (`isActive: false`). |

### 6.10 Roadside Assistance — `/api/assistance`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/assistance/estimate` | Customer | Body: `{ issueType }`. Returns roadside `PriceBreakdown` (distance fee 0) without saving. |
| POST | `/api/assistance` | Customer | Body: `{ vehicleId?, issueType, description, location: { lat, lng }, address }`. Creates `Pending` request with `estimatedPrice`. Emits `assistance:new`. |
| GET | `/api/assistance` | Auth (role-scoped) | Customer → own; Driver → assigned; Admin → all. Filters: `status, issueType, paymentStatus`. |
| GET | `/api/assistance/available` | Driver (approved) | Pending requests with `driver: null` (limited fields). |
| GET | `/api/assistance/:id` | Customer (owner) / assigned Driver / Admin | Full request tailored to viewer. |
| POST | `/api/assistance/:id/accept` | Driver (approved, available, idle van) | Atomic `Pending → Accepted`; sets driver/van, `distanceKm`, refreshes `estimatedPrice`. |
| POST | `/api/assistance/:id/assign` | Admin | Body: `{ driverId, vanId }`. Assign or reassign while `Accepted`. |
| PATCH | `/api/assistance/:id/status` | Assigned Driver | Body: `{ status, note? }`. Allowed: `On The Way`, `Arrived`, `Completed`. |
| POST | `/api/assistance/:id/cancel` | Customer (owner) / Admin | Body: `{ reason }`. Allowed before `Completed`; releases driver/van. |

### 6.11 Reviews — `/api/reviews` (Phase 8 — create + mine live)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/reviews` | Customer | Body: `{ bookingId, rating (integer 1–5), comment? ≤500 }`. Booking must be the customer's own (else `404`) and `Completed` (else `400 BOOKING_NOT_COMPLETED`); one review per booking (`409 REVIEW_EXISTS`). Snapshots `booking.driver`; notifies the driver. **Live in Phase 8.** Driver rating aggregates arrive with driver profiles. |
| GET | `/api/reviews/my` | Customer | Own reviews newest first, each with a booking/vehicle summary. **Live in Phase 8.** |
| GET | `/api/reviews/booking/:bookingId` | Customer (owner) / assigned Driver / Admin | The review for a booking (if any) — currently served embedded in `GET /api/bookings/:id`; a standalone route is *planned*. |
| GET | `/api/reviews/driver/:driverId` | Auth | Visible reviews for a driver, plus `ratingAvg`, `ratingCount`. *Planned (Phase 10).* |
| GET | `/api/reviews` | Admin | All reviews including hidden. *Planned (admin phase).* |
| PATCH | `/api/reviews/:id/visibility` | Admin | Body: `{ isHidden }`. *Planned (admin phase).* |

### 6.12 Notifications — `/api/notifications` (Phase 8 — list live)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/notifications` | Auth (`protect`) | Own notifications, newest first (max 100); `?unread=true` filter; returns `unreadCount`. **Live in Phase 8.** |
| PATCH | `/api/notifications/:id/read` | Auth (recipient) | Mark one as read (`readAt` set). *Planned.* |
| PATCH | `/api/notifications/read-all` | Auth | Mark all own notifications as read. *Planned.* |
| DELETE | `/api/notifications/:id` | Auth (recipient) | Delete one own notification. *Planned.* |

### 6.12a Complaints — `/api/complaints` (Phase 8 — Live)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/complaints` | Customer | Body: `{ category, message (10–1000), bookingId? }`. A related booking must be the customer's own (else `404`). Saves an `open` complaint and notifies all active admins. Admin triage endpoints are *planned*. |

### 6.13 Admin — `/api/admin`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/admin/dashboard` | Admin | Aggregates: user counts by role, driver counts by verification status, van counts by status, bookings/assistance counts by status, `unpaidCompleted`, total revenue from `paid` payments (INR), recent bookings and requests. |

### 6.14 Health — `/api/health`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/health` | Public | `{ success: true, data: { status: 'ok', service: 'ev-rescue-api', db: 'connected' / 'disconnected', uptimeSeconds, timestamp } }` for uptime checks and local verification. Implemented in Phase 2 (`server/src/routes/index.js`). |

### 6.15 Endpoint Count by Module

| Module | Endpoints |
|---|---|
| Auth | 3 (all live: register, login, me) |
| Users | 5 (2 live in Phase 5: `PUT /api/users/profile`, `PUT /api/users/change-password`; 3 admin endpoints planned) |
| Vehicles | 6 (all live in Phase 6) |
| Stations (sample) | 2 |
| Pricing | 6 (1 live in Phase 7: `GET /api/pricing/active`) |
| Bookings | 9 (5 live by Phase 8: estimate, create, my, get-by-id, cancel; available/accept/assign/status planned) |
| Payments | 5 |
| Drivers | 8 (4 live in Phase 9: me, me/status, me/earnings, me/history) |
| Service vans | 8 (0 live — seed-created only in Phase 9) |
| Assistance | 10 |
| Reviews | 5 (2 live in Phase 8: `POST /`, `GET /my`) |
| Notifications | 4 (1 live in Phase 8: `GET /`) |
| Complaints | 1 (live in Phase 8: `POST /`) |
| Admin | 1 |
| Health | 1 |

After Phase 9, **Auth** (`/api/auth/register`, `/api/auth/login`, `/api/auth/me`), **Users** (`/api/users/profile`, `/api/users/change-password`), **Vehicles** (all six `/api/vehicles` endpoints), **Pricing** (`GET /api/pricing/active`), **Bookings** (`POST /estimate` (saves nothing), `POST /` (create, server-repriced), `GET /my`, `GET /:id`, `PUT /:id/cancel`), **Reviews** (`POST /`, `GET /my`), **Notifications** (`GET /`), **Complaints** (`POST /`), **Drivers** (`GET /me`, `PATCH /me/status`, `GET /me/earnings`, `GET /me/history`) and **Health** (`/api/health`) are live. Every other endpoint in this section is the plan for a later phase.

---

## 7. Socket.IO Events

Implemented in `server/src/sockets/`: `index.js` (server setup, JWT handshake, room joins), `booking.socket.js` (booking + location events), `assistance.socket.js` (assistance + location events). Helpers `getIO`, `emitToUser`, `emitToRole`, `emitToBooking` live in `server/src/utils/socket.js`.

### 7.1 Connection, Authentication and Rooms

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser (socket.io-client)
    participant IO as Socket.IO server
    participant DB as MongoDB Atlas

    B->>IO: connect with auth.token = JWT
    IO->>IO: verify JWT, check user isActive
    alt invalid token or inactive user
        IO-->>B: connect_error (Unauthorized)
    else valid
        IO->>DB: load user role (and driver verificationStatus)
        IO->>IO: join user:userId
        IO->>IO: join role:admin (admins) or role:driver (approved drivers only)
        IO-->>B: connected
    end
    B->>IO: booking:subscribe bookingId
    IO->>DB: check requester is customer owner, assigned driver, or admin
    alt allowed
        IO->>IO: socket.join(booking:bookingId)
        IO-->>B: booking:updated (current snapshot)
    else not allowed
        IO-->>B: error event (Forbidden)
    end
```

| Room | Who is in it | Used for |
|---|---|---|
| `user:<userId>` | Every connected socket of that user | Personal notifications, their own booking/payment updates |
| `role:admin` | All connected admins | New job broadcasts, payment updates, driver availability |
| `role:driver` | Connected drivers with `verificationStatus === 'approved'` | Pending booking/assistance broadcasts |
| `booking:<bookingId>` | Customer owner, assigned driver, subscribed admins | Live booking updates and `booking:location` |
| `assistance:<assistanceId>` | Customer owner, assigned driver, subscribed admins | Live assistance updates and `assistance:location` |

**Automatic room joins:** when a booking is created the customer's sockets are joined to `booking:<id>`; when a driver accepts, that driver's sockets are joined (`io.in('user:<driverUserId>').socketsJoin('booking:<id>')`); admin assign joins the driver and lets admins subscribe. Client additionally emits `booking:subscribe` after page load/refresh/reconnect. For assistance requests the same pattern uses `assistance:subscribe`.

### 7.2 Client → Server Events

| Event | Payload | Who may emit | Server validation and effect |
|---|---|---|---|
| `booking:subscribe` | `{ bookingId }` | Customer owner, assigned Driver, Admin | Checks the booking exists and requester is a participant; joins `booking:<id>`; sends current `booking:updated` snapshot; otherwise emits `error` |
| `booking:unsubscribe` | `{ bookingId }` | Members of the room | Leaves `booking:<id>` |
| `driver:location` | `{ bookingId, lat, lng, heading?, speed? }` | Assigned driver of that booking | Booking must be `Accepted`, `On The Way` or `Arrived`; `lat` −90..90, `lng` −180..180; DB write throttled (≥ 5 s) updates `Driver.currentLocation`, `ServiceVan.currentLocation`, `ServiceVan.lastLocationAt`; emits `booking:location` to `booking:<id>` |
| `assistance:subscribe` | `{ assistanceId }` | Customer owner, assigned Driver, Admin | Same participant check; joins `assistance:<id>`; sends `assistance:updated` snapshot |
| `assistance:unsubscribe` | `{ assistanceId }` | Members of the room | Leaves `assistance:<id>` |
| `assistance:location` | `{ assistanceId, lat, lng, heading?, speed? }` | Assigned driver of that request | Request must be `Accepted`, `On The Way` or `Arrived`; same validation/throttle; emits `assistance:location` to `assistance:<id>` |

Driver availability is **not** a socket event: the driver calls `PATCH /api/drivers/me/status`, and the server broadcasts `driver:availability` to `role:admin`.

### 7.3 Server → Client Events

| Event | Payload | Emitted to | When |
|---|---|---|---|
| `booking:new` | `{ booking }` — bookingNumber, vehicle summary, location, address, connectorType, requestedKwh, estimatedPrice, createdAt (no customer phone) | `role:driver`, `role:admin` | Booking created (`Pending`) |
| `booking:updated` | `{ bookingId, status, driver?, serviceVan?, estimatedPrice?, finalPrice?, paymentStatus?, changedAt }` — minimal, no contact details; clients fetch `GET /api/bookings/:id` for full details | `booking:<id>`, `user:<customerId>`, `user:<driverUserId>` if assigned, `role:admin` | Created, accepted/assigned, status change, cancellation, payment status change |
| `booking:location` | `{ bookingId, lat, lng, heading?, speed?, updatedAt }` | `booking:<id>` | `driver:location` accepted |
| `assistance:new` | `{ request }` — requestNumber, issueType, description, location, address, estimatedPrice, createdAt (no customer phone) | `role:driver`, `role:admin` | Assistance request created (`Pending`) |
| `assistance:updated` | `{ assistanceId, status, driver?, serviceVan?, estimatedPrice?, finalPrice?, paymentStatus?, changedAt }` | `assistance:<id>`, `user:<customerId>`, `user:<driverUserId>` if assigned, `role:admin` | Created, accepted/assigned, status change, cancellation, payment status change |
| `assistance:location` | `{ assistanceId, lat, lng, heading?, speed?, updatedAt }` | `assistance:<id>` | `assistance:location` accepted |
| `payment:updated` | `{ paymentId, referenceType, referenceId, status, amount, currency, paidAt? }` | `user:<customerId>`, `role:admin` | Payment verified (`paid`) or refunded |
| `notification:new` | `{ notification }` (full Notification document) | `user:<recipientId>` | Any notification is created |
| `driver:availability` | `{ driverId, status, updatedAt }` | `role:admin` | Driver goes online/offline or becomes busy/available |
| `error` | `{ event, message }` | Only the socket that sent the invalid action | Unauthorized or invalid socket action (never crashes the connection) |

### 7.4 Realtime Rules

1. **Never trust the client for state.** `driver:location` only moves a marker; it never changes booking status. Status changes happen only through REST (`PATCH /api/bookings/:id/status`).
2. **Emit after the database write.** Controllers persist first, then emit. Emission failures are logged and must not fail the HTTP request.
3. **Minimal payloads.** Broadcasts to `role:driver` never include customer phone numbers; a driver fetches full details after accepting.
4. **Reconnect = resync.** `SocketContext` reconnects with the token, re-subscribes to the active booking/assistance room, and the page re-fetches REST data to catch anything missed.
5. **Client setup:** `io(VITE_SOCKET_URL, { auth: { token } })`; all listener setup/cleanup happens in `SocketContext` / `useSocket` hooks so components stay simple.
6. **Location source:** browser `navigator.geolocation.watchPosition` while the driver has an active job in `Accepted`, `On The Way` or `Arrived`. Requires HTTPS or `localhost` and user permission; if denied, the UI tells the driver to enable location and the map simply has no live marker (no fake movement).

---

## 8. Folder Structure

Structure after Phase 9 (driver panel). Items marked "later" are added in the phases that need them; today the repo contains `AGENTS.md`, `README.md`, `.gitignore`, `docs/`, the `client/` React app (public website, real Login/Signup, the customer dashboard shell with real Dashboard overview + My Profile + My Vehicles + Book/Emergency Charging with confirm-on-summary + My Bookings history/detail + Reviews + Help & Support complaint form, the driver shell with Dashboard/Profile/Booking History/Earnings and a Booking Requests placeholder, Leaflet location picker, and labelled "Coming soon" placeholders for the remaining customer pages, plus the admin placeholder dashboard) and the `server/` API (auth routes, user profile/change-password routes, vehicle routes, pricing active lookup, booking estimate/create/list/detail/cancel routes, review routes, notification list route, complaint route, driver own-panel routes, middleware, `User` + `Vehicle` + `Driver` + `ServiceVan` + `Pricing` + `Booking` + `Review` + `Notification` + `Complaint` models, admin + pricing + driver seeds, `GET /api/health`). The only remaining empty folder is `client/src/assets/` (kept with `.gitkeep`). The server folders must stay exactly as listed in `AGENTS.md` (`config`, `models`, `controllers`, `routes`, `middleware`, `sockets`, `utils`).

Phase 9 scope notes: the driver panel is **online/offline + profile/earnings/history only** — there is still **no job pool, accept/assign or status-advancement API**, so Booking Requests is a labelled placeholder and bookings remain `Pending`/`Cancelled` via API (reviews of `Completed` bookings were QA-verified with test-only DB completions). Going online requires an approved profile (`isApproved`) and an assigned, available van; earnings are computed server-side from `Completed` bookings assigned to the driver (payouts are not processed in Phase 9). Test driver + van come from `npm run seed:driver` (`DRIVER_PASSWORD` from `server/.env`); there is no public driver sign-up and no admin driver/van screen yet. Bookings persist as `Pending` with a server-recalculated price snapshot (client price/status/payment fields ignored; a map pin is required; no payment is taken — `paymentStatus` stays `unpaid`; creation/estimates use `distanceKm: 0` until van assignment). Notifications are saved in MongoDB and listable via the API, with no bell/page UI or Socket.IO push yet. Prices are always calculated on the server from the active `Pricing` list (`npm run seed:pricing` creates the default; without an active list estimates/creation answer `400 PRICING_NOT_CONFIGURED`). Vehicle management remains **customer-only and owner-scoped**. The sample charging-station map is **not** in Phase 9 — the customer Stations page is still a labelled placeholder and the map arrives in Phase 10. Public registration is still **customer-only**; admin user/pricing/booking management is deferred to later phases. `/admin/dashboard` remains a clearly labeled "Placeholder dashboard" screen. Inside the customer shell, Dashboard overview, My Profile, My Vehicles, the booking flow, Reviews and Help & Support are real; Roadside Help, My Requests, Charging Stations and Notifications are clearly labelled "Coming soon" placeholders, and the remaining dashboard stat card (Total spent) shows `—` / "No data yet" until payments exist (no invented numbers; Saved vehicles / Active bookings / Completed rescues show real counts). The Contact form is still a browser-validated demo that clearly says no message was sent; testimonial stories, contact details and the rate card remain marked as sample/demo content.

```text
EV - Rescue/
├── AGENTS.md                      # Project rules + Status section
├── README.md                      # Windows setup, env values, run commands, expected output
├── .gitignore                     # node_modules, .env, dist, logs
├── docs/
│   └── ARCHITECTURE.md            # This document
│
├── client/                        # React SPA (Vite, JavaScript)
│   ├── .env.example
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js             # React + Tailwind CSS v4 plugins
│   ├── .oxlintrc.json             # oxlint config from the Vite template
│   ├── README.md                  # Short pointer to the root README
│   ├── public/
│   │   ├── favicon.svg
│   │   └── robots.txt
│   └── src/
│       ├── main.jsx               # React root
│       ├── App.jsx                # BrowserRouter around AuthProvider + AppRoutes
│       ├── index.css              # Tailwind v4 import + @theme brand tokens + bg-grid-soft utility
│       ├── assets/                # (empty today, .gitkeep) later: logo.svg and images
│       ├── utils/
│       │   ├── siteData.js        # Public website copy: nav, contact, services, steps, pricing, FAQs, testimonials
│       │   ├── authStorage.js     # localStorage token/user helpers + UNAUTHORIZED_EVENT name
│       │   ├── roles.js           # Role home paths, labels, post-login redirect (postLoginPath)
│       │   ├── apiError.js        # parseApiError: Axios error -> { message, fieldErrors }
│       │   ├── authValidation.js  # Browser-side Login/Signup + profile/change-password checks (server validates again)
│       │   ├── customerNav.js     # Customer sidebar groups/items + getCustomerPageTitle(pathname)
│       │   ├── driverNav.js       # Driver sidebar groups/items + getDriverPageTitle(pathname)
│       │   ├── formatDate.js      # formatDate / formatDateTime for display (dashboard, timelines)
│       │   ├── vehicleData.js     # Popular Indian EV quick-fill dataset + vehicleType/connectorType options
│       │   ├── vehicleValidation.js # Add/Edit Vehicle browser checks + payload builder (server validates again)
│       │   ├── bookingValidation.js # Book Charging percent/target checks + estimate/create payload builders
│       │   ├── reviewValidation.js  # Review rating/comment browser checks
│       │   ├── complaintValidation.js # Help complaint topic/message checks + payload builder
│       │   ├── formatCurrency.js    # formatINR(value) -> "₹573.95" (display only)
│       │   └── (later) constants.js
│       ├── services/              # Axios wrappers for backend modules
│       │   ├── http.js            # Shared Axios instance (baseURL, timeout); attaches Bearer token; clears session + fires event on 401
│       │   ├── auth.service.js    # registerRequest, loginRequest, fetchMe
│       │   ├── user.service.js    # updateProfileRequest (PUT /users/profile), changePasswordRequest (PUT /users/change-password)
│       │   ├── vehicle.service.js # fetch/create/update/setDefault/delete vehicle requests (/vehicles)
│       │   ├── booking.service.js # estimate/create/list-my/get/cancel booking requests (/bookings)
│       │   ├── review.service.js  # createReviewRequest, fetchMyReviewsRequest (/reviews)
│       │   ├── notification.service.js # fetchNotificationsRequest (/notifications)
│       │   ├── complaint.service.js # createComplaintRequest (/complaints)
│       │   ├── driver.service.js  # fetchDriverProfile/earnings/history + updateDriverStatus (/drivers/me*)
│       │   └── (later) station, assistance, payment, admin .service.js files
│       ├── context/
│       │   ├── AuthContext.jsx    # AuthProvider: user, loading, login, register, logout, updateUser; verifies saved token via GET /auth/me
│       │   └── authContext.js     # createContext(null) kept separate so AuthContext.jsx only exports components
│       ├── hooks/
│       │   ├── usePageTitle.js    # Sets the browser tab title per page
│       │   └── useAuth.js         # Reads AuthContext; throws outside AuthProvider (later: useSocket, useBookingTracking)
│       ├── routes/
│       │   ├── AppRoutes.jsx      # Public pages, /login, /signup, /dashboard redirect, customer area under CustomerLayout, driver area under DriverLayout, admin placeholder, 404
│       │   └── ProtectedRoute.jsx # Login check + optional allowedRoles check (loading -> /login or own dashboard -> Outlet)
│       ├── layouts/
│       │   ├── PublicLayout.jsx   # Navbar + Outlet + Footer, scroll-to-top / #anchor handling
│       │   ├── CustomerLayout.jsx # Customer shell: fixed desktop sidebar, off-canvas mobile drawer, sticky topbar, logout, skip link
│       │   └── DriverLayout.jsx   # Driver shell: same sidebar/drawer/topbar pattern for /driver/*
│       ├── pages/
│       │   ├── public/
│       │   │   ├── Home.jsx       # "/" landing page: Hero, About, Services, How It Works, Why Choose, Pricing, Testimonials, FAQ, Contact
│       │   │   ├── About.jsx      # "/about"
│       │   │   ├── Services.jsx   # "/services" (anchors #mobile-charging, #towing, ...)
│       │   │   ├── HowItWorks.jsx # "/how-it-works" (steps, status flow, rescue-ready tips)
│       │   │   ├── Pricing.jsx    # "/pricing" (rate cards, worked examples)
│       │   │   ├── Contact.jsx    # "/contact"
│       │   │   └── NotFound.jsx   # "*" 404 page
│       │   ├── auth/
│       │   │   ├── Login.jsx      # "/login" real login form + role-based redirect
│       │   │   └── Signup.jsx     # "/signup" real customer sign-up form (customer accounts only)
│       │   ├── customer/
│       │   │   ├── Dashboard.jsx     # "/customer/dashboard" real overview: greeting, stat cards (vehicles/bookings live, spent "—"), quick actions, account card
│       │   │   ├── Profile.jsx       # "/customer/profile" edit name + phone, read-only email, change password
│       │   │   ├── NewBooking.jsx    # "/customer/bookings/new" estimate form (vehicle, percents, map pin/geolocation, server price)
│       │   │   ├── EmergencyBooking.jsx # "/customer/bookings/emergency/new" same form locked to Emergency
│       │   │   ├── BookingSummary.jsx # "/customer/bookings/new/summary" review + Confirm (creates the Pending booking)
│       │   │   ├── Bookings.jsx      # "/customer/bookings" real history: status filter, cards, empty/error states
│       │   │   ├── BookingDetails.jsx # "/customer/bookings/:id" detail: snapshot breakdown, timeline, cancel, review
│       │   │   ├── Reviews.jsx       # "/customer/reviews" rate completed bookings + my reviews list
│       │   │   ├── Help.jsx          # "/customer/help" Help & Support complaint form + sample-labelled contacts
│       │   │   ├── NewAssistance.jsx # "/customer/assistance/new" labelled "Coming soon" placeholder
│       │   │   ├── AssistanceList.jsx# "/customer/assistance" labelled "Coming soon" placeholder
│       │   │   ├── Vehicles.jsx      # "/customer/vehicles" real garage: cards, empty/loading/error states, add/edit/delete/default
│       │   │   ├── Stations.jsx      # "/customer/stations" labelled "Coming soon" placeholder (sample map in a later phase)
│       │   │   ├── Notifications.jsx # "/customer/notifications" labelled "Coming soon" placeholder
│       │   │   └── (later) AssistanceDetails.jsx, live tracking inside BookingDetails, and the real tools behind the placeholders
│       │   ├── driver/
│       │   │   ├── Dashboard.jsx  # "/driver/dashboard" availability toggle, earnings stats, van card, recent bookings
│       │   │   ├── Profile.jsx    # "/driver/profile" read-only account/license/approval/location/van
│       │   │   ├── Bookings.jsx   # "/driver/bookings" assigned booking history + status filter
│       │   │   ├── Earnings.jsx   # "/driver/earnings" daily/total cards + completed list (no payouts yet)
│       │   │   ├── Requests.jsx   # "/driver/bookings/requests" labelled Coming soon placeholder (job pool later)
│       │   │   └── (later) ActiveJob.jsx (status, location, deliveredKwh) with the lifecycle phase
│       │   └── admin/
│       │       ├── Dashboard.jsx  # "/admin/dashboard" placeholder (role-guarded)
│       │       └── (later) Users.jsx, Drivers.jsx (approve/reject/suspend), Vans.jsx, Bookings.jsx,
│       │                    Assistance.jsx, Pricing.jsx, Reviews.jsx (hide/unhide)
│       ├── components/
│       │   ├── Button.jsx         # variants: primary, dark, light, outline, outline-light, ghost, ghost-light
│       │   ├── Input.jsx          # input / select / textarea with label, icon, error, hint
│       │   ├── Card.jsx           # surface variants + optional link + hover lift
│       │   ├── Badge.jsx          # mint, dark, light, outline, amber pills
│       │   ├── Modal.jsx          # portal dialog: Escape/backdrop close, focus trap, scroll lock
│       │   ├── Accordion.jsx      # FAQ accordion with animated height
│       │   ├── Navbar.jsx         # sticky responsive navbar + mobile menu; Log in/Sign up vs Dashboard/Log out from AuthContext
│       │   ├── Footer.jsx         # dark brand footer; auth links follow the login state
│       │   ├── Logo.jsx           # bolt badge + EV RESCUE wordmark
│       │   ├── Icon.jsx           # hand-written inline SVG icon set (no icon library)
│       │   ├── Container.jsx      # shared max-width wrapper
│       │   ├── SectionTitle.jsx   # eyebrow badge + title + description
│       │   ├── PageHeader.jsx     # dark header band for inner pages
│       │   ├── CtaBand.jsx        # reusable call-to-action band
│       │   ├── ServiceDetails.jsx # "what's included" block for a service
│       │   ├── PricingCards.jsx   # Mobile Charging + Roadside Assistance rate cards
│       │   ├── ContactForm.jsx    # browser-validated demo form (not connected to a server yet)
│       │   ├── AuthShell.jsx      # two-column brand/form layout shared by Login + Signup
│       │   ├── FormAlert.jsx      # red form-level error alert (role="alert")
│       │   ├── FormSuccess.jsx    # green confirmation box (role="status") for saved forms
│       │   ├── PageLoader.jsx     # "Checking your session…" loading state
│       │   ├── RoleDashboardPlaceholder.jsx # Honest placeholder content for the admin dashboard
│       │   ├── customer/
│       │   │   ├── StatCard.jsx          # Dashboard stat card; defaults to "—" + "No data yet"
│       │   │   ├── CustomerComingSoon.jsx # Labelled "Coming soon" layout shared by unfinished customer pages
│       │   │   └── VehicleFormModal.jsx  # Add/Edit vehicle modal (quick-fill, validation, server field errors)
│       │   ├── map/
│       │   │   └── LocationPicker.jsx   # Leaflet+OSM pin picker: click/drag pin, "Use my current location" (geolocation)
│       │   ├── booking/
│       │   │   ├── PriceEstimationCard.jsx # Server price breakdown card (estimate + stored snapshot)
│       │   │   └── StatusBadge.jsx       # Colour-coded booking status pill
│       │   ├── review/
│       │   │   └── RatingInput.jsx       # Interactive/read-only 1–5 star picker
│       │   └── home/              # Home sections: Hero, AboutSection, ServicesSection, HowItWorksSection,
│       │                          # WhyChooseSection, PricingSection, TestimonialsSection, FaqSection, ContactSection
│       │                          # later: StationsMap/LiveTrackingMap, assistance/, payment/,
│       │                          # NotificationBell, UserMenu, EmptyState, Spinner
│
└── server/                        # Node.js + Express (ES modules)
    ├── .env.example
    ├── .gitignore
    ├── package.json               # scripts: dev (nodemon server.js), start (node server.js), seed:admin, seed:pricing, seed:driver
    ├── server.js                  # load env, connect DB, create HTTP server, init Socket.IO, listen
    └── src/
        ├── app.js                 # express app, helmet/cors/morgan/json, /api routes, notFound + errorHandler
        ├── config/
        │   ├── env.js             # loads server/.env relative to this file, warns about missing vars, isJwtConfigured()
        │   ├── db.js              # connectDB() using MONGO_URI + getDbStatus()
        │   └── razorpay.js        # (later) Razorpay instance with key id + secret (TEST keys)
        ├── models/
        │   ├── User.js            # Phase 4: name, email, phone, passwordHash, role, isActive, lastLoginAt, timestamps
        │   ├── Vehicle.js         # Phase 6: owner, vehicleType, brand, model, batteryCapacityKwh, connectorType, plateNumber, isDefault, isActive
        │   ├── Pricing.js         # Phase 7: name, serviceType, currency, baseFee, perKwhRate, perKmRate, freeKm, emergencySurcharge, gstPercent, isActive
        │   ├── Booking.js         # Phase 8: customer, vehicle, driver(null), serviceType, batteries, location, priceBreakdown, status/history, paymentStatus
        │   ├── Review.js          # Phase 8: booking(unique), customer, driver snapshot, rating 1-5, comment, isHidden
        │   ├── Notification.js    # Phase 8: recipient, type, title, message, data, link, isRead/readAt
        │   ├── Complaint.js       # Phase 8: user, booking?, category, message, status
        │   ├── Driver.js          # Phase 9: user(unique), licenseNumber(unique), status online/offline, isApproved, currentLocation, totalEarnings
        │   ├── ServiceVan.js      # Phase 9: vanNumber(unique), batteryCapacityKwh, connectorTypes, assignedDriver(sparse unique), status available/busy/maintenance
        │   └── (later) AssistanceRequest.js, Payment.js
        ├── controllers/
        │   ├── auth.controller.js # register (customer only), login, getMe
        │   ├── user.controller.js # updateProfile (own name + phone), changePassword (bcrypt verify + re-hash)
        │   ├── vehicle.controller.js # owner-scoped CRUD, set default, soft delete + default promotion
        │   ├── pricing.controller.js # getActivePricing (any logged-in role)
        │   ├── booking.controller.js # estimate + create/list-my/get/cancel (server-repriced, owner-scoped)
        │   ├── review.controller.js  # create (own Completed, once) + list mine
        │   ├── notification.controller.js # list own (+ unreadCount)
        │   ├── complaint.controller.js # create for Help & Support (admins notified)
        │   ├── driver.controller.js    # getMe + status toggle (approval/van guards) + earnings + history
        │   └── (later) station, payment, van, assistance, admin controllers
        ├── routes/
        │   ├── index.js           # mounts /auth, /users, /vehicles, /bookings, /pricing, /reviews, /notifications, /complaints, /drivers and GET /api/health under /api
        │   ├── auth.routes.js     # express-validator chains + rate limiters + validate + controller
        │   ├── user.routes.js     # protect + validators (read-only fields rejected) + updateProfile / changePassword
        │   ├── vehicle.routes.js  # protect + authorize(customer) + vehicle validators + CRUD/default/delete
        │   ├── pricing.routes.js  # protect + GET /active
        │   ├── booking.routes.js  # protect (+customer for write/list) + percent/location validators + estimate/create/my/get/cancel
        │   ├── review.routes.js   # protect + authorize(customer) + rating validators + POST / + GET /my
        │   ├── notification.routes.js # protect + GET /
        │   ├── complaint.routes.js    # protect + authorize(customer) + category/message validators + POST /
        │   ├── driver.routes.js       # protect + authorize(driver) + status/coordinate validators + me/status/earnings/history
        │   └── (later) station, payment, van, assistance, admin routes
        ├── middleware/
        │   ├── auth.middleware.js     # protect: verify JWT, load fresh user, reject missing/inactive
        │   ├── role.middleware.js     # authorize(...roles)
        │   ├── rateLimit.middleware.js# loginLimiter + registerLimiter (JSON 429)
        │   ├── validate.middleware.js # express-validator result -> 422
        │   └── error.middleware.js    # notFound + central error handler (Mongoose/JWT/duplicate/JSON errors)
        ├── sockets/
        │   ├── index.js               # initSocket(httpServer) with CORS + connection logs (JWT handshake + room joins later)
        │   ├── booking.socket.js      # (later) subscribe, driver:location, booking events
        │   └── assistance.socket.js   # (later)
        └── utils/
            ├── ApiError.js            # Error subclass with statusCode, errors[], code
            ├── asyncHandler.js        # wraps async controllers, forwards errors
            ├── generateToken.js       # jwt.sign({ sub, role }); refuses placeholder/empty JWT_SECRET
            ├── phone.js               # normalizePhone + PHONE_PATTERN (10-15 digits, optional +)
            ├── constants.js           # ROLES / USER_ROLES, VEHICLE_TYPES, CONNECTOR_TYPES, BOOKING_SERVICE_TYPES, BOOKING_STATUSES, PAYMENT_STATUSES, COMPLAINT_*, DRIVER_STATUSES, SERVICE_VAN_STATUSES (more enums later)
            ├── plateNumber.js           # normalizePlateNumber + PLATE_NUMBER_PATTERN (server-wide plate format)
            ├── licenseNumber.js         # normalizeLicenseNumber + LICENSE_NUMBER_PATTERN
            ├── vanNumber.js             # normalizeVanNumber + VAN_NUMBER_PATTERN
            ├── priceCalculator.js     # calculateChargingPrice: battery %, distance, emergency -> INR breakdown (round2)
            ├── notify.js              # createNotification (best-effort) + notifyAdmins fan-out
            ├── publicUser.js          # toPublicUser(user): explicit public fields (never passwordHash)
            ├── publicVehicle.js       # toPublicVehicle(vehicle): explicit public vehicle fields
            ├── publicPricing.js       # toPublicPricing(pricing): explicit public price-list fields
            ├── publicBooking.js       # toPublicBooking(booking, vehicle, review): explicit public booking fields
            ├── publicReview.js        # toPublicReview(review, bookingSummary?)
            ├── publicNotification.js  # toPublicNotification(notification)
            ├── publicComplaint.js     # toPublicComplaint(complaint)
            ├── publicDriver.js        # toPublicDriver(driver, user, van): explicit public driver fields
            ├── publicServiceVan.js    # toPublicServiceVan(van)
            ├── seedAdmin.js           # npm run seed:admin: creates/updates admin from ADMIN_* env vars
            ├── seedPricing.js         # npm run seed:pricing: creates/updates + activates the default charging rates
            ├── seedDriver.js          # npm run seed:driver: creates/updates approved test driver + assigned van (DRIVER_* env)
            └── (later) haversine.js, bookingStatus.js, generateReference.js,
                        verifyRazorpaySignature.js, socket.js, sampleStations.js
```

**Package scripts**

| App | Script | Command |
|---|---|---|
| server | `dev` | `nodemon server.js` (restarts on file changes) |
| server | `start` | `node server.js` |
| server | `seed:admin` | `node src/utils/seedAdmin.js` (creates/updates the admin from `ADMIN_*` in `server/.env`; idempotent) |
| server | `seed:pricing` | `node src/utils/seedPricing.js` (creates/updates + activates the default charging price list; idempotent — run once after setup so estimates work) |
| server | `seed:driver` | `node src/utils/seedDriver.js` (creates/updates the approved test driver + assigned van from `DRIVER_*` env vars in `server/.env`; `DRIVER_PASSWORD` required, never printed; idempotent) |
| client | `dev` | `vite` (default `http://localhost:5173`) |
| client | `build` | `vite build` |
| client | `preview` | `vite preview` |
| client | `lint` | `oxlint` |

Root has no `package.json`; `client/` and `server/` are installed and run independently (`npm install` in each). The only empty folder today is `client/src/assets/` (kept with `.gitkeep`).

---

## 9. Real vs Simulated vs Not Included

Rule 5 of `AGENTS.md`: never fake features; label anything simulated. This table is the contract for what the app may claim.

| Area | Classification | Details and required labeling |
|---|---|---|
| Accounts, login, JWT, RBAC | **Real (Phase 4 core + Phase 5 profile/password)** | bcrypt hashing (12 rounds), JWT auth, customer-only public sign-up, login, `/api/auth/me`, editing own name + phone (`PUT /api/users/profile`), changing own password with current-password verification (`PUT /api/users/change-password`), `protect` + `authorize` middleware, login/register rate limiting (in-memory store), seeded admin. Not built yet: changing email, avatar upload, admin user activation/deactivation, driver accounts/`Driver` profile, email/SMS verification, password reset (no mail/SMS provider in the stack) and token revocation (an already-issued JWT stays valid until it expires, including after a password change). |
| Customer dashboard shell | **Real shell; real overview + profile + vehicles + booking flow + reviews/help; unbuilt tools are placeholders** | `CustomerLayout` (sidebar, mobile drawer, topbar, logout), Dashboard overview, My Profile, My Vehicles, Book/Emergency Charging (estimate + confirm), My Bookings history/detail, Reviews and Help & Support are real. Dashboard stat cards show `—` / "No data yet" until payments exist — no sample numbers — except Saved vehicles / Active bookings / Completed rescues, which show real counts. Roadside Help, My Requests, Charging Stations and Notifications pages are labelled **Coming soon** placeholders with no fake data (notifications themselves are saved and API-listable). The admin dashboard remains a labelled **Placeholder dashboard** screen. |
| Driver panel | **Real shell + panel; job requests are a placeholder** | `DriverLayout` (same login page, role redirect to `/driver/dashboard`), Dashboard with online/offline toggle (approval + van guards), today's/total earnings from completed assigned bookings, read-only Profile, Booking History and Earnings pages are real. **Booking Requests** is a labelled Coming soon placeholder — no job pool/accept flow exists yet, so no requests are shown or faked. Earnings are tracked totals, **not payouts** (payments phase). Test driver + van come from `npm run seed:driver` (no public driver sign-up). |
| Customer vehicles (garage) | **Real (Phase 6)** | Owner-only CRUD under `/api/vehicles` (another customer's vehicle answers `404`); add/edit modal form, delete-confirmation modal, set-default, soft delete with default promotion, duplicate active plate rejected (`409`). The popular-EV quick-fill dataset (`utils/vehicleData.js`) only pre-fills editable form fields — battery/connector values are a convenience guide the UI tells users to verify; nothing is auto-saved from it. |
| Database | **Real** | MongoDB Atlas via Mongoose. |
| Pricing | **Real (Phase 7 seeded list)** | Calculated only on the server (`utils/priceCalculator.js`) from the active `Pricing` list; the browser never sends a price. Seed rates (₹49 + ₹18/kWh + ₹12/km after 5 free km + ₹150 emergency, 18% GST) match the public sample rate card and are project defaults, not fetched market data. Admin price-list management arrives in a later phase. |
| Booking estimate | **Real (saves nothing)** | `POST /api/bookings/estimate` returns the server breakdown (`saved: false`) for the customer's own saved vehicle; the estimate card is badged "Estimate only". Estimates never create bookings. |
| Booking persistence | **Real (Phase 8, Pending only)** | `POST /api/bookings` server-reprices and stores a `Pending` booking with its breakdown snapshot (`paymentStatus: 'unpaid'`, `driver: null`); history/detail/cancel (Pending/Accepted) work over the API for owner/assigned driver/admin only. No payment is taken and no van is assigned yet — the UI says so. |
| Booking lifecycle + assistance | **Planned (Phase 10+)** | Accept/assign, status advancement to `Completed` (with `deliveredKwh`), distance-fee refresh at acceptance and live updates over Socket.IO arrive with driver accounts. Until then bookings remain `Pending`/`Cancelled` via the API (QA simulated completion by direct DB update only). |
| Driver live location | **Stored snapshot only (Phase 9); live streaming planned** | `currentLocation` is saved when coordinates are sent with the availability toggle (plain `{lat,lng,updatedAt}`). Continuous `driver:location` streaming over Socket.IO during active jobs arrives with the lifecycle phase. Needs HTTPS or `localhost` plus location permission; no fake movement is ever shown. |
| Maps | **Real** | Leaflet with OpenStreetMap public tile servers. No routing or geocoding engine: location is a map pin plus a typed address; `distanceKm` is straight-line Haversine, not road distance; no ETA is shown. |
| Charging stations | **Simulated (sample data)** | Static list in `server/src/utils/sampleStations.js`. API responses include `simulated: true`; UI shows a "Sample station data — demo only" banner and "Not live availability" note. Not affiliated with real operators; no live connector status or prices. |
| Energy delivered (kWh) | **Driver-reported** | The driver types `deliveredKwh` at completion; it is not measured by charging hardware. UI labels it "Driver-reported energy (kWh)" and the final price is based on it. No OCPP/charger telemetry integration. |
| Payments and refunds | **Razorpay TEST mode** | Real Razorpay SDK flow (order creation, Checkout, HMAC signature verification, refund API) using test keys. Only test cards/UPI work; no real money moves. UI shows a "Test mode — no real payment" badge; docs never call it live payments. No webhooks: the verify endpoint is authoritative. |
| Notifications | **Real in-app (Phase 8, DB + API)** | Saved in MongoDB on booking created/cancelled, review received and complaints received (admins); listable at `GET /api/notifications` with `unreadCount`. No bell/page UI and no Socket.IO push yet. No email, SMS or push notifications. |
| Reviews and driver ratings | **Real storage (Phase 8); aggregates planned** | One review per Completed booking by its customer (`POST /api/reviews`, `GET /api/reviews/my`). Driver `ratingAvg`/`ratingCount` aggregation and admin moderation arrive with driver profiles/admin. |
| Dispatch | **Manual** | First eligible driver to accept, or admin assigns. No automatic nearest-driver algorithm, no route optimization. |
| Driver verification | **Manual admin approval** | Driver types license number and expiry; admin approves/rejects/suspends. No document upload, OCR, or government registry check. |
| Roadside assistance workflow | **Real request workflow** | Request, price, assignment, status, tracking and test payment are real software. The physical roadside help itself is performed by the driver, as in real life. |
| Admin analytics | **Real (simple aggregates)** | Counts and revenue totals computed from the database with Mongoose queries; not a BI/warehouse tool. |
| Chat / masked calling | **Not included** | No in-app chat or number masking. The customer's phone number is shown to the driver only after accepting the job (the page tells the customer this). |
| Native mobile apps | **Not included** | Responsive web only (desktop, tablet, mobile). |

**UI labeling checklist** (must appear wherever the feature is shown):

1. Stations page/map: "Sample stations (demo data) — not live availability".
2. Before completion: prices are labeled "Estimate" (the estimate card carries an "Estimate only" badge); a confirmed booking's stored breakdown is shown on its detail page as its booked estimate. The final amount is labeled "Final price" and only exists after `Completed` (later phase).
3. Delivered energy input and final breakdown: "Energy delivered is reported by the driver".
4. Payment screens: "Razorpay Test Mode — no real money is charged".
5. Distance-based charges: note that distance is straight-line from the van's position at acceptance and excludes road routing/ETA.
6. Available driver jobs: pending customer phone/location are hidden until the job is accepted.
7. Admin dashboard (`/admin/dashboard`): labeled "Placeholder dashboard" with a note that the listed tools are not live yet; it shows only real account details returned by `/api/auth/me`. Driver Booking Requests (`/driver/bookings/requests`) is badged "Coming soon" and states no requests can be accepted yet.
8. Customer dashboard: overview stat cards show `—` and "No data yet" until real data exists (Saved vehicles / Active bookings / Completed rescues are real counts; Total spent stays `—` until payments); unfinished customer pages (Roadside Help, My Requests, Charging Stations, Notifications) carry a "Coming soon" badge and an explicit "This page is a placeholder." note. Book Charging states that confirming saves a `Pending` booking with no payment taken yet; Help & Support labels its email/phone/support-hours as sample demo details. Bookings stuck at `Pending` must not imply a van is on its way — assignment/tracking copy says it arrives in a later phase.
9. Signup/Login: public sign-up creates customer accounts only; the page and docs say driver onboarding and admin tools arrive in later phases.

---

## 10. Assumptions and Environment Variables

### 10.1 Assumptions and Decisions

- **Service area:** no geofencing in v1; any valid coordinates are accepted. Sample stations cover a small demo area (near the configured demo city) and the UI says so.
- **Currency and tax:** INR only. `gstPercent` is a configurable pricing field (seeded at 18% GST) and is not a statutory tax filing feature. Prices are always calculated on the server (`priceCalculator.js`) from the active `Pricing` list — the client never sends a price, and the estimate ignores any price fields it does send.
- **Payment timing:** payment is collected only after completion (no advance, no pre-authorization, no cancellation fee). Unpaid completed jobs stay visible to admin.
- **One active pricing list per service type** (`charging`, `roadside`). Phase 7 seeds only `charging` (`npm run seed:pricing`); if no active list exists, estimates, booking creation and `GET /api/pricing/active` return a clear `400 PRICING_NOT_CONFIGURED`. Estimates and creation use `distanceKm: 0` (no van assigned yet), so the distance fee is ₹0 with the UI saying travel is added once a van is assigned.
- **Booking Phase 8 limits:** created bookings are always `Pending` with `driver: null`, `paymentStatus: 'unpaid'` and a frozen server-side `priceBreakdown` snapshot at distance 0; location is plain `{lat,lng,address}` (GeoJSON + `bookingNumber` arrive with driver assignment). Notifications are DB records listable via API (no Socket.IO push or bell UI yet). Reviews require a `Completed` booking, which no API can produce until the driver phase — QA simulated completion with a direct DB update.
- **One van per driver** (active assignment). A driver needs an approved profile and an assigned idle van to accept jobs.
- **Roles:** users cannot change their own role. Phase 4 public sign-up creates `customer` accounts only; `admin` is created by `npm run seed:admin`; driver accounts and the `Driver` profile are not open for public sign-up and arrive in a later phase. Profile editing can only change `name` and `phone` — `email`, `role` and `isActive` remain server-controlled (attempts to send them are rejected with `422`).
- **Time zone:** timestamps stored in UTC; the client formats them in local time.
- **Language:** English only. Theme: light, in the brand palette (dark green, light green, white, light grey).
- **Images/uploads:** none planned in v1 (no file-upload storage in the stack); `avatarUrl` is an optional URL only. Driver license proof is manual through admin approval of typed details.
- **Socket scaling:** single server instance; Socket.IO default in-memory adapter. Running multiple instances with a shared adapter is out of scope.
- **Security trade-offs:** JWT in `localStorage` for simplicity; no refresh tokens or token revocation list (deactivated accounts are rejected because `protect` reloads the user on every request, and the current password is always required to set a new one; an already-issued JWT stays valid until it expires, including after a password change); `helmet`, `cors` restricted to `CLIENT_URL`, validation on all writes, and explicit public-field serializers. Rate limiting uses `express-rate-limit`'s default in-memory store (per server instance, resets on restart) — fine for a single dev server; use a shared store when running multiple instances. Documented so it can be hardened later.
- **Docs-first:** any deviation from this document during implementation requires updating this file in the same change.

### 10.2 Environment Variables

**`server/.env.example`**

| Variable | Example | Purpose |
|---|---|---|
| `PORT` | `5000` | API + Socket.IO port |
| `NODE_ENV` | `development` | Hides stack traces in production |
| `MONGO_URI` | `mongodb+srv://<user>:<password>@<cluster>/ev_rescue` | MongoDB Atlas connection string |
| `JWT_SECRET` | `replace_with_a_long_random_string` | Signs/verifies JWTs; the server refuses to sign or verify tokens while this placeholder is unchanged |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime, e.g. `7d`, `12h`, `30m` |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS origin + Socket.IO origin |
| `RAZORPAY_KEY_ID` | `rzp_test_xxxxxxxxxxxx` | Razorpay **TEST** key id (payments phase) |
| `RAZORPAY_KEY_SECRET` | `xxxxxxxxxxxxxxxx` | Razorpay **TEST** key secret, server only (payments phase) |
| `ADMIN_NAME` | `EV Rescue Admin` | `npm run seed:admin` only (defaults to `EV Rescue Admin`) |
| `ADMIN_EMAIL` | `admin@evrescue.test` | `npm run seed:admin` only (required; admin login id) |
| `ADMIN_PHONE` | `+919999999999` | `npm run seed:admin` only (required; 10–15 digits, optional `+`) |
| `ADMIN_PASSWORD` | `replace_with_a_strong_password` | `npm run seed:admin` only (required; min 8 chars, placeholder rejected, hashed with bcrypt before saving and never printed) |

Real `.env` files are git-ignored; only `.env.example` files are committed. Secrets live only in `server/.env` (the Razorpay secret never reaches the client; the client receives only the public `keyId` in the create-order response).

**`client/.env.example`**

| Variable | Example | Purpose |
|---|---|---|
| `VITE_API_URL` | `http://localhost:5000/api` | Axios base URL |
| `VITE_SOCKET_URL` | `http://localhost:5000` | Socket.IO server URL |
| `VITE_OSM_TILE_URL` | `https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png` | Optional tile URL override (defaults to OpenStreetMap in code) |

**Startup behavior with missing env values:** the server does not crash when `server/.env` is absent or incomplete. `config/env.js` applies safe defaults (`PORT=5000`, `CLIENT_URL=http://localhost:5173`) and `warnMissingEnv()` prints the names of missing variables — never their values. `connectDB()` skips the connection when `MONGO_URI` is empty and logs a friendly error if Atlas is unreachable, while `GET /api/health` keeps answering with `db: "disconnected"`. Auth routes need `MONGO_URI` and a real `JWT_SECRET` (otherwise the API answers `500 AUTH_NOT_CONFIGURED`); `npm run seed:admin` additionally needs `ADMIN_EMAIL`, `ADMIN_PHONE` and `ADMIN_PASSWORD`. Razorpay keys are only needed when the payments phase is implemented. The seed script refuses to promote an existing customer/driver email and updates an existing admin idempotently when re-run.

### 10.3 How This Document Is Used in Later Phases

- Each phase implements only the modules listed for it in `AGENTS.md` → Status, following this document.
- When a phase ends, the Status section in `AGENTS.md` is updated with what was done and what is next.
- New endpoints, events, fields or collections are added to this document in the same change that introduces them, so `docs/ARCHITECTURE.md` never drifts from the code.
