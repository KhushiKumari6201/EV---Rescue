# EV Rescue

**Charge Anywhere, Get Help Everywhere.**

EV Rescue is an on-demand mobile EV charging and roadside assistance **web platform**. Service vans travel to the customer's location. One responsive website with role-based dashboards for **Customer**, **Driver** and **Admin**.

> **Current stage:** Phase 9 (driver panel) is complete. Drivers get a real **DriverLayout** shell (same login page, role redirect): Dashboard with **online/offline toggle**, today's/total earnings and assigned-van card, read-only Driver Profile, Booking History and Earnings pages. **Booking Requests is a labelled placeholder** — there is still no job pool/accept flow, no status advancement and no payment (`paymentStatus` stays `unpaid`). Booking persistence + reviews/notifications/complaints (Phase 8), pricing/estimates (Phase 7), vehicles (Phase 6), the customer shell + profile (Phase 5) and auth (Phase 4) are also complete. The sample charging-station map, booking lifecycle with drivers, payments and admin tools arrive in later phases. **One-time setup:** run `npm run seed:pricing` and `npm run seed:driver` in `server/` once (see Step 3) so prices exist and you have an approved test driver with a van to log in with.

- Architecture and full plan: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
- Project rules and phase status: [`AGENTS.md`](AGENTS.md)

---

## What exists after Phase 9

| App | What is set up |
|---|---|
| `server/` | Node.js + Express 5 (ES modules), Socket.IO attached (not used by pages yet), MongoDB via Mongoose. `User` model; `POST /api/auth/register` (customer only), `POST /api/auth/login`, `GET /api/auth/me`; `PUT /api/users/profile` (update own name + phone) and `PUT /api/users/change-password` (verify current password, then re-hash the new one); `Vehicle` model and customer-only CRUD under `/api/vehicles` (`GET/POST /`, `GET/PUT/DELETE /:id`, `PATCH /:id/default`) — every query is scoped to the token's owner, plates are normalized and unique among active vehicles, delete is a soft delete that promotes a new default; `Pricing` model + `npm run seed:pricing` (seeded default: ₹49 + ₹18/kWh + ₹12/km after 5 free km + ₹150 emergency, 18% GST), server-side `priceCalculator`, `POST /api/bookings/estimate` (returns the breakdown, saves nothing) and `GET /api/pricing/active` (any logged-in role); `Booking` model (customer/vehicle/driver-null/serviceType/battery levels/location/price snapshot/status+history/deliveredKwh/paymentStatus) with `POST /api/bookings` (server-repriced, client prices ignored), `GET /api/bookings/my`, `GET /api/bookings/:id` (owner/assigned driver/admin), `PUT /api/bookings/:id/cancel` (Pending/Accepted only); `Review` + `Notification` + `Complaint` models with `POST /api/reviews`, `GET /api/reviews/my`, `GET /api/notifications`, `POST /api/complaints`; **new in Phase 9:** `Driver` model (unique user ref, unique normalized licenseNumber, `online|offline` status, `isApproved`, optional currentLocation, stored `totalEarnings`) and `ServiceVan` model (unique vanNumber, battery, connectorTypes, sparse-unique assignedDriver, `available|busy|maintenance`) with driver-only `GET /api/drivers/me`, `PATCH /api/drivers/me/status` (online requires approval + an available assigned van), `GET /api/drivers/me/earnings` (daily/total from Completed assigned bookings) and `GET /api/drivers/me/history`, plus `npm run seed:driver` to create/update the approved test driver + van (no van HTTP APIs yet); bcrypt hashing + JWT; `protect` / `authorize` middleware; `express-validator` validation; central error handler; rate limiting on login + sign-up; `npm run seed:admin` / `seed:pricing` / `seed:driver` scripts; `GET /api/health`. |
| `client/` | Vite + React 19 (JavaScript), Tailwind CSS v4 brand theme, React Router, Axios, socket.io-client, Leaflet + react-leaflet (installed). Full public website (Home, About, Services, How It Works, Pricing, Contact, 404), real **Login** and **Signup** pages, `AuthContext`, and a role-guarded **customer dashboard shell** at `/customer/*` (`CustomerLayout`: desktop sidebar, mobile drawer, topbar with name + logout). Real pages: **Dashboard overview**, **My Profile**, **My Vehicles** (card list, add/edit modal with popular-EV quick-fill, delete confirmation, set-default), **Book Charging** + **Emergency Charging** (saved-vehicle select, current/target %, Standard/Emergency, manual address, Leaflet location picker with click/drag pin + "Use my current location" geolocation, server **Price Estimation** card), **Booking Summary** (Confirm booking now saves a `Pending` booking; no payment taken), **My Bookings** history (status filter) + **Booking Detail** (stored breakdown, timeline, cancel, review), **Reviews** (rate completed bookings once + my reviews) and **Help & Support** (working complaint form; contacts labelled sample demo details). Labelled "Coming soon" pages: Roadside Help, My Requests, Charging Stations, Notifications (notifications exist via API but have no page yet). A role-guarded **driver shell** at `/driver/*` (`DriverLayout`: desktop sidebar, mobile drawer, topbar with name + logout) with real **Driver Dashboard** (online toggle, today's/total earnings, completed count, assigned van, recent bookings), **Driver Profile** (read-only account/license/approval/location/van), **Booking History** (assigned bookings + status filter), **Earnings** (daily/total + completed list; payouts not processed yet) and a **Booking Requests** placeholder page. The admin dashboard is still a clearly labelled placeholder at `/admin/dashboard`. Auth-aware Navbar/Footer. |

Installed server packages: `express`, `mongoose`, `dotenv`, `cors`, `bcryptjs`, `jsonwebtoken`, `socket.io`, `express-validator`, `helmet`, `morgan`, `express-rate-limit`, and dev-only `nodemon`.

Installed client packages: `react`, `react-dom`, `react-router-dom`, `axios`, `socket.io-client`, `leaflet`, `react-leaflet`, `tailwindcss`, `@tailwindcss/vite`.

> **Phase 9 scope and honest labels:**
> - **Driver panel is availability/earnings/history only — no job flow yet.** Drivers can toggle online/offline (going online requires an approved profile and an available assigned van; the server enforces both), view their profile, earnings and assigned booking history. **Booking Requests is a Coming soon placeholder**: there is no job pool, accept/assign or status advancement in Phase 9, so no requests are shown or faked. Test driver logins come from `npm run seed:driver` — public driver sign-up still does not exist.
> - **Earnings are tracked totals, not payouts.** Daily/total earnings are computed on the server from `Completed` bookings assigned to the driver; no money is paid out in Phase 9 (payments phase is later), and the pages say so.
> - **Bookings are saved as `Pending` — with no van assignment and no payment yet.** Confirming on the summary page POSTs the booking; the server reprices it (distance ₹0 until a van exists) and stores the snapshot. The UI says plainly that payment is not taken and assignment/tracking arrive in later phases, so a `Pending` booking must not look like a van is on its way. You can cancel while `Pending`/`Accepted` (bookings can only be `Pending` or `Cancelled` via API until the lifecycle phase).
> - **Price is always server-side.** The browser sends vehicle id, current/target %, Standard/Emergency and the pin; the server prices from your saved vehicle's real battery size and the active `Pricing` list (seed it once with `npm run seed:pricing`) and **ignores any client-sent price/status/payment fields** on both estimate and create. Changing vehicle/percent/service clears the previous estimate so a stale total is never shown as current.
> - **Travel is not charged yet.** With no van assigned there is no server-known distance, so the distance fee is ₹0 and the card says travel is added once a van is assigned (the estimate API accepts `distanceKm` for later phases).
> - **Location is honest and required to book:** the Leaflet pin comes from a map click/drag or the browser's own geolocation ("Use my current location"). If permission is denied or location is unavailable, the picker shows an error and sets **no** pin — it never invents coordinates — and Confirm then asks you to set a pin. Map tiles are OpenStreetMap; if the map area is blank, check your connection (the form and estimate still work).
> - **Reviews are real but gated:** one review per booking, only by its customer, only after `Completed`. No API can complete a booking yet (driver phase), so the Reviews page honestly shows "Nothing to review yet" until a booking is completed; reviewers never see other customers' bookings.
> - **Notifications are recorded, not yet shown in a bell/page.** Booking created/cancelled, reviews received and complaints received create in-app notification records (listable via `GET /api/notifications`, with `unreadCount`); the Notifications sidebar page stays a labelled placeholder and there is no live push yet.
> - **Help & Support contacts are sample demo details** (same labelled email/phone/hours as the public site). The complaint form itself is real and saves to the database, notifying admins in-app; there is no admin screen or reply tracking yet.
> - **My Vehicles** is real: add, edit, delete and choose a default among **your own** vehicles. Only the signed-in customer's vehicles are ever returned — another customer's vehicle answers `404`, and drivers/admins get `403` from the vehicle APIs.
> - The Dashboard overview's **Saved vehicles**, **Active bookings** and **Completed rescues** cards show real counts (with a **Live** badge). **Total spent** still shows `—` / **No data yet** because payments do not exist yet — no invented numbers.
> - Number plates are normalised (`mh 12-ab 1234` → `MH12AB1234`) and must be unique among active vehicles across all accounts; deleting a vehicle frees its plate. Deleting your default vehicle automatically promotes your newest remaining vehicle (the confirmation dialog tells you which one).
> - The Add/Edit form's "popular EV" quick-fill (Tata, MG, Mahindra, Ather, Ola, etc.) only pre-fills editable fields — check battery/connector values match your own vehicle. Nothing is saved until you submit.
> - **My Profile** is real: edit your name and phone number, and change your password. Email, role and active status cannot be changed here (the server rejects attempts). Changing your password keeps you signed in on this device; use the new password next time you log in.
> - Roadside Help, My Requests, Charging Stations and Notifications are clearly labelled **Coming soon** placeholder pages. Every sidebar link works and says plainly that the tool is not built yet.
> - The admin dashboard is still a **Placeholder dashboard** screen showing only real account details from `/api/auth/me`. Driver Booking Requests is badged **Coming soon** and states no requests can be accepted yet.
> - Public sign-up creates **customer** accounts only. Driver accounts are created by the seed script (or later by an admin screen); driver approval/van assignment screens and admin user/pricing/booking management are not built yet; admin is created with the seed script.
> - The public Contact form is still a browser-validated demo that states no message was sent; testimonials, contact details and the rate card are marked as sample/demo content.
> - The client calls `/api/auth/*`, `/api/users/profile`, `/api/users/change-password`, `/api/vehicles*`, `/api/bookings*`, `/api/reviews*`, `/api/complaints` and `/api/drivers/me*` (notifications are fetched only by API clients for now).

---

## Prerequisites (Windows)

1. **Node.js 20 LTS or newer** (includes npm). Tested with Node `24.13.0` and npm `11.6.2`. Check in PowerShell:
   ```powershell
   node -v
   npm -v
   ```
2. **PowerShell** or the VS Code integrated terminal.
3. **MongoDB** connection string. MongoDB Atlas free tier (M0) is recommended; a local MongoDB server works too. Accounts, login and `seed:admin` need a working database.
4. **Razorpay** account in **TEST mode** — only needed for the payments phase; leave those values as placeholders for now.

---

## Step 1 — Open the project

```powershell
cd "D:\EV - Rescue"
```

Dependencies are already installed in this workspace. After cloning the repo on another machine, run `npm install` in each app:

```powershell
cd "D:\EV - Rescue\server"
npm install

cd "D:\EV - Rescue\client"
npm install
```

---

## Step 2 — Create your `.env` files (you fill these values yourself)

The repo ships only `.env.example` templates. Create your own `server/.env` and `client/.env` from them — these files are not included and are gitignored. **Never commit `.env`.**

```powershell
cd "D:\EV - Rescue\server"
Copy-Item .env.example .env

cd "D:\EV - Rescue\client"
Copy-Item .env.example .env
```

### Values in `server/.env`

| Variable | Fill it now? | What to put |
|---|---|---|
| `PORT` | Keep `5000` | Change only if port 5000 is busy (then update the URLs in `client/.env` too). |
| `NODE_ENV` | Keep `development` | In `production`, internal error details are hidden. |
| `CLIENT_URL` | Keep `http://localhost:5173` | Must match the URL you open the React app with (no trailing slash) or the browser gets CORS errors. |
| `MONGO_URI` | **Yes — required for accounts** | MongoDB Atlas connection string (steps below) or a local MongoDB URL such as `mongodb://127.0.0.1:27017/ev_rescue`. Without it `/api/health` shows `"db": "disconnected"` and auth routes fail. |
| `JWT_SECRET` | **Yes — required for auth** | Long random string. Generate one in PowerShell: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. The server refuses to sign/verify tokens while the placeholder from `.env.example` is still there. |
| `JWT_EXPIRES_IN` | Keep `7d` | How long a login stays valid, e.g. `7d`, `12h`, `30m`. |
| `ADMIN_NAME` | Optional | Display name for the seeded admin; defaults to `EV Rescue Admin`. |
| `ADMIN_EMAIL` | **Yes — for the seed script** | The admin's login email (must be unique and valid). |
| `ADMIN_PHONE` | **Yes — for the seed script** | 10–15 digits, optional leading `+`, e.g. `+919999999999`. |
| `ADMIN_PASSWORD` | **Yes — for the seed script** | Pick your own strong password (at least 8 characters). Replace `replace_with_a_strong_password`; the seed script rejects placeholders. |
| `RAZORPAY_KEY_ID` | Later (payments phase) | Razorpay Dashboard → **Account & Settings → API Keys → Generate Test Key**. Must start with `rzp_test_`. Never use live keys. |
| `RAZORPAY_KEY_SECRET` | Later (payments phase) | Shown once when you generate the test key. Server-side only — never put it in `client/.env`. |

**Getting `MONGO_URI` from MongoDB Atlas**

1. Create a free cluster (M0) at <https://www.mongodb.com/cloud/atlas>.
2. **Database Access** → add a database user (username + password). If the password contains special characters like `@`, `:`, `/` or `#`, URL-encode them (e.g. `@` → `%40`).
3. **Network Access** → **Add IP Address** → **Add Current IP Address** (for local development only; avoid `0.0.0.0/0` in real deployments).
4. **Database → Connect → Drivers → Node.js** → copy the connection string.
5. In `server/.env`, replace `<password>` and make sure the database name `ev_rescue` appears before the `?`, for example:
   ```text
   MONGO_URI=mongodb+srv://evuser:MyPass123@cluster0.abcde.mongodb.net/ev_rescue?retryWrites=true&w=majority
   ```

### Values in `client/.env`

| Variable | Value | Notes |
|---|---|---|
| `VITE_API_URL` | `http://localhost:5000/api` | Axios base URL. Must match the server `PORT`. |
| `VITE_SOCKET_URL` | `http://localhost:5000` | Socket.IO URL (same host/port as the API, without `/api`). |
| `VITE_OSM_TILE_URL` | keep the OpenStreetMap URL | Optional override for Leaflet tiles. |

Only put public values in `client/.env` — every `VITE_*` variable is visible in the browser.

After editing any `.env` file, **restart** the affected app.

---

## Step 3 — Create the admin account (once)

Make sure `server/.env` has `MONGO_URI`, `ADMIN_EMAIL`, `ADMIN_PHONE` and `ADMIN_PASSWORD`, then run:

```powershell
cd "D:\EV - Rescue\server"
npm run seed:admin
```

Expected output:

```text
[db] MongoDB connected: ...
[seed] Admin account created: your-admin-email
[seed] The password was hashed with bcrypt and is not printed here.
```

Good to know:

- Running `npm run seed:admin` again updates the existing admin from `.env` and re-activates it (safe to repeat).
- The script refuses to promote an existing customer/driver email to admin — use a different `ADMIN_EMAIL`.
- The password is hashed by the `User` model with bcrypt (12 rounds) before saving and is never printed.
- If a variable is missing, the error lists only the variable **names**.

### Seed the default prices (once, for the estimate flow)

Price estimates need one active price list. With `MONGO_URI` set in `server/.env`, run:

```powershell
cd "D:\EV - Rescue\server"
npm run seed:pricing
```

Expected output:

```text
[seed] Default price list created and activated: "Standard charging"
[seed] Rates: base ₹49 + ₹18/kWh + ₹12/km after 5 free km + ₹150 emergency surcharge, GST 18%.
```

Running it again restores those defaults and re-activates the list (safe to repeat; it deactivates any other active charging list). Without it, Book Charging estimates return `400 PRICING_NOT_CONFIGURED` ("Charging prices are not set up yet…").

### Seed a test driver + van (once, for the driver panel)

There is no public driver sign-up. To get a driver login for testing, set `DRIVER_PASSWORD` in `server/.env` (8+ characters, not the placeholder — see `server/.env.example` for the other optional `DRIVER_*` test defaults), then run:

```powershell
cd "D:\EV - Rescue\server"
npm run seed:driver
```

Expected output (first run):

```text
[seed] Driver account created: driver@evrescue.test
[seed] Driver profile created (approved, offline).
[seed] Van VAN-001 created and assigned to the test driver.
[seed] Log in with DRIVER_EMAIL + DRIVER_PASSWORD from server/.env (password not printed).
```

Running it again updates the same account/profile/van (safe to repeat; the driver keeps one van). The script refuses to promote an existing customer/admin email — use a different `DRIVER_EMAIL`. Log in with that email + your `DRIVER_PASSWORD` to reach `/driver/dashboard`. Without approval or an assigned van, the online toggle is refused by the server.

---

## Step 4 — Run both apps (two terminals)

### Terminal 1 — API server

```powershell
cd "D:\EV - Rescue\server"
npm run dev
```

Expected output (with valid `.env`):

```text
[db] MongoDB connected: ...
[server] EV Rescue API running at http://localhost:5000
[server] Health check: http://localhost:5000/api/health
[server] Allowed client origin: http://localhost:5173
```

If `RAZORPAY_*` keys are still placeholders, you will also see a friendly `[env] Missing in server/.env: RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET` warning — that is expected until the payments phase. If `MONGO_URI` or `JWT_SECRET` is missing, you will see a warning naming them; the server still starts, but register/login will not work until they are set and the server is restarted.

### Terminal 2 — React client

```powershell
cd "D:\EV - Rescue\client"
npm run dev
```

Expected output:

```text
  VITE v8.x.x  ready in ~1s

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

Open **http://localhost:5173/** in your browser (use `localhost`, not `127.0.0.1`, so it matches `CLIENT_URL`).

---

## What you should see

### In the browser at http://localhost:5173/

- **Navbar** — sticky bar with the EV RESCUE logo and links (Home, About, Services, How It Works, Pricing, Contact). On the right:
  - **Logged out:** `Log in` and `Sign up`.
  - **Logged in:** a small account chip (initials, name, role), `Dashboard` (goes to your role dashboard) and `Log out`.
  - Below desktop width everything collapses into a hamburger menu with the same auth actions; the footer links follow the same logged-in/logged-out state.
- **Public pages** — Home (`/`), About (`/about`), Services (`/services`), How It Works (`/how-it-works`), Pricing (`/pricing`), Contact (`/contact`) and a styled 404 for unknown URLs.
- **Signup (`/signup`)** — real customer registration form (full name, phone, email, password, confirm password) with browser validation, inline field errors, server duplicate checks, and a clear note that public sign-up is customer-only.
- **Login (`/login`)** — real email + password login for customers, drivers and admins, with browser validation and server error messages.
- **After login/sign-up** — you are redirected by role:

  | Role | Landing URL | What you see |
  |---|---|---|
  | Customer | `/customer/dashboard` | The **customer dashboard shell**: dark sidebar on desktop (a slide-in drawer behind the ☰ button on tablet/mobile), sticky topbar with your initials, name, role and **Log out**, and the **Dashboard overview** page. |
  | Driver | `/driver/dashboard` | Honest **Placeholder dashboard** for driver tools (driver accounts are not open for public sign-up yet). |
  | Admin | `/admin/dashboard` | Honest **Placeholder dashboard** for admin tools (log in with the seeded admin). |

- **Customer dashboard shell (`/customer/*`)** — the sidebar (or mobile drawer) links to:
  - **Dashboard overview** (`/customer/dashboard`) — greeting, four stat cards (**Saved vehicles**, **Active bookings** and **Completed rescues** show real counts with a **Live** badge; **Total spent** still shows `—` + **No data yet** because payments are not built), quick actions for booking charging / roadside help / vehicles / stations, your real account details (name, email, phone, member since) and a short "what works today / not live yet" note.
  - **My Profile** (`/customer/profile`) — edit your name and phone number (email is read-only), and change your password with your current password as proof.
  - **My Vehicles** (`/customer/vehicles`) — your garage: cards for each saved EV (type, battery, connector, plate, added date, **Default** badge), **Add vehicle** / **Edit** modal form (with a popular-Indian-EV quick-fill dropdown), **Make default**, and **Delete** behind a confirmation dialog. An empty garage shows a "No vehicles yet" state with an add button.
  - **Book Charging** (`/customer/bookings/new`) + **Emergency Charging** (`/customer/bookings/emergency/new`) — choose a saved vehicle (your default is preselected), enter current/target charge, Standard/Emergency, optional manual address, and set your location on the Leaflet/OpenStreetMap picker (click/drag the pin or **Use my current location**). **Get my estimate** shows the server breakdown card; **Review booking summary** opens `/customer/bookings/new/summary` where **Confirm booking** saves a `Pending` booking at the server-recalculated price (pin required; no payment taken yet) and lands you on its detail page.
  - **My Bookings** (`/customer/bookings`) — your booking history: **Filter by status** dropdown, cards with vehicle/service/charge/energy/total/date/payment, and **View details** into **Booking Detail** (`/customer/bookings/:id`: stored price breakdown, status timeline, cancel while Pending/Accepted behind a confirmation modal, and review after completion).
  - **Reviews** (`/customer/reviews`) — rate each `Completed` booking once with stars + comment, and see your submitted reviews.
  - **Help & Support** (`/customer/help`) — complaint form (topic, optional related booking, message) that saves via `POST /api/complaints`; the listed email/phone/hours are labelled sample demo details.
  - **Roadside Help** (`/customer/assistance/new`), **My Requests** (`/customer/assistance`), **Charging Stations** (`/customer/stations`), **Notifications** (`/customer/notifications`) — each opens a clearly labelled **Coming soon** placeholder page explaining what it will do, with links back to the dashboard and profile. (Notifications data exists via `GET /api/notifications`; only its page/bell UI is missing.)
  - On desktop (≥1024 px wide) the sidebar is fixed on the left; on tablet/mobile it becomes an off-canvas drawer opened with the ☰ button and closed with the ✕, the backdrop, the Escape key or by choosing a link.
- **Driver dashboard shell (`/driver/*`)** — same login page (drivers land on `/driver/dashboard`); the sidebar (or mobile drawer) links to:
  - **Driver Dashboard** (`/driver/dashboard`) — availability card with **Go online / Go offline** toggle, stat cards (Today's earnings, Total earnings, Completed bookings, Account status), assigned-van card, and recent assigned bookings. Going online requires an approved profile and an available assigned van (the server refuses otherwise with a plain message).
  - **Booking Requests** (`/driver/bookings/requests`) — clearly labelled **Coming soon** placeholder: the job pool/accept flow arrives in a later phase, so no requests are shown.
  - **Booking History** (`/driver/bookings`) — bookings assigned to you with a **Filter by status** dropdown.
  - **Earnings** (`/driver/earnings`) — daily/total earnings from completed assigned bookings plus the completed list; payouts are not processed yet.
  - **My Profile** (`/driver/profile`) — read-only account, licence number, approval, last shared location and assigned van.
  - Unknown driver URLs (`/driver/anything-unknown`) return to `/driver/dashboard`; customers/admins opening driver pages are redirected to their own dashboards.
- **Route protection** — opening `/customer/...`, `/driver/dashboard`, `/admin/dashboard` or `/dashboard` while logged out redirects to `/login` with a note ("Please log in to open that page."). After logging in you return to the page you wanted if it belongs to your role area (for example `/customer/profile`); otherwise you go to your own dashboard. Opening another role's pages while logged in (for example a customer opening `/admin/dashboard`, or a driver opening `/customer/dashboard`) redirects to your own dashboard. Unknown customer URLs (`/customer/does-not-exist`) return to `/customer/dashboard`.
- **Session restore** — refreshing the page keeps you logged in: the saved token is checked with `GET /api/auth/me`. If the token is invalid/expired or the account was deactivated, the session is cleared and you are sent back to `/login`. Logging out (topbar, placeholder dashboard, navbar or mobile menu) clears the saved token and user and returns you to the home page.

### Honest labelling still in place

- The Contact form validates in your browser; after valid input it clearly states that **no message was sent**.
- Testimonials, the rate card and contact details are labelled as sample/demo content.
- Customer Dashboard overview stat cards show `—` and **No data yet** until real data exists — nothing is invented. (Saved vehicles / Active bookings / Completed rescues are real counts; Total spent stays `—` until payments.)
- The vehicle quick-fill battery/connector values are a labelled guide only; the form tells you to verify them against your own vehicle.
- Unfinished customer pages are badged **Coming soon** and carry a "This page is a placeholder." note.
- Book Charging's price card is badged **Estimate only** (estimates save nothing); the Booking Summary states that confirming saves a `Pending` booking at the server price with **no payment taken yet**. A `Pending` booking never implies a van is assigned or on its way.
- Help & Support labels its email/phone/support hours as sample demo details (the complaint form itself is real).
- The admin dashboard is badged **Placeholder dashboard** and says which tools are not built yet. Driver Booking Requests is badged **Coming soon** and states no requests can be accepted yet.
- Driver earnings are tracked booking totals, not payouts — the Earnings/Dashboard pages say payouts are not processed yet, and a driver's `Pending` bookings never imply a van assignment.
- No external images are used — icons and illustrations are hand-written SVG and CSS.

---

## How to test — in the browser

Start both apps (Steps 3–4) and open <http://localhost:5173/>. Use a real, unique email and phone number in the steps below.

### Accounts, guards and placeholders

1. **Signed-out state:** the Navbar (desktop) and hamburger menu (mobile width) show **Log in** and **Sign up**. Open the mobile menu and confirm the same.
2. **Signup validation:** go to **Sign up** (`/signup`) and click **Create customer account** with empty fields → five inline errors appear (name, phone, email, password, confirm password). Type an invalid email, a short phone/password and mismatched passwords → specific messages appear under each field.
3. **Signup success:** fill in a valid name, phone (e.g. `+91 98765 43210`), a new email, password (8–72 chars) and matching confirmation → you land on `/customer/dashboard` inside the customer dashboard shell. Confirm:
   - The sticky topbar shows your initials, name, "Customer account" and **Log out**. Below 1024 px wide the sidebar is replaced by the ☰ button; on a wide desktop window the dark sidebar is fixed on the left.
   - The page says "Welcome back, <first name>"; **Active bookings**, **Completed rescues** and **Total spent** show `—` with **No data yet**, while **Saved vehicles** shows your real count (0 for a new account) with a **Live** badge.
   - **Your account** shows your real name, email, normalised phone and member-since date; quick actions open the matching customer pages.
   - Refreshing the page keeps you logged in.
   - DevTools → **Application → Local Storage** has `ev_rescue_token` and `ev_rescue_user`; the saved user object contains no password field.
4. **Duplicate signup:** log out, open `/signup`, and try the same email with a different phone → the email field and alert show "An account with this email already exists." Try the same phone with a different email → the phone field error appears.
5. **Guarded routes (logged out):** open `/customer/profile` (or `/customer/dashboard`) directly → redirected to `/login` with "Please log in to open that page." Then log in as your customer → you return to the page you asked for (`/customer/profile`).
6. **Wrong role:** while logged in as the customer, open `/admin/dashboard` and `/driver/dashboard` → both redirect you to `/customer/dashboard`. `/dashboard`, `/customer` and `/customer/anything-unknown` also end up on `/customer/dashboard`.
7. **Wrong credentials:** log out, open `/login`, enter your email with a wrong password → "Invalid email or password." appears (the same message is shown for an unknown email). Your password is never stored or displayed.
8. **Tampered token:** while logged in, use DevTools to set `ev_rescue_token` in Local Storage to `tampered.jwt.token`, then reload a protected page → the token is rejected, storage is cleared, and you are sent to `/login`.
9. **404:** open `/does-not-exist` → styled "This page took a wrong turn" page with a link home.
10. **Admin login:** log out, open `/login`, and log in with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `server/.env` → you land on `/admin/dashboard` with the **Placeholder dashboard** badge (the admin tools are not built yet). Open `/customer/dashboard` or `/customer/profile` → redirected back to `/admin/dashboard`. Log out.
11. **Driver login (seeded test driver):** run `npm run seed:driver` in `server/` once (Step 3; needs `DRIVER_PASSWORD` in `server/.env` — the script never prints it). Then log in at `/login` with your `DRIVER_EMAIL` + `DRIVER_PASSWORD` → you land on `/driver/dashboard` in the driver shell; opening `/admin/dashboard` or `/customer/dashboard` redirects back to `/driver/dashboard`. (The seeded account is for testing — remove or re-password it before using a real database.)

### Customer dashboard shell, profile and password (Phase 5)

12. **Sidebar links and placeholder pages:** while logged in as your customer, click every item in the sidebar (or mobile drawer): Dashboard overview, Book Charging, Emergency Charging, My Bookings, Roadside Help, My Requests, Reviews, My Vehicles, Charging Stations, Notifications, Help & Support, My Profile. Each opens with no console errors, the current item is highlighted, and the topbar shows the page name (on tablet/desktop width). Finished pages (Dashboard overview, My Profile, My Vehicles, Book/Emergency Charging, My Bookings, Reviews, Help & Support) work directly; every unfinished page (Roadside Help, My Requests, Charging Stations, Notifications) shows the amber **Coming soon** badge, a "This page is a placeholder." note and **Back to dashboard** / **Go to my profile** buttons.
13. **Mobile drawer:** narrow the browser below 1024 px (or use device emulation). The sidebar disappears and ☰ appears in the topbar. Open the drawer and close it four ways: the **✕** button, clicking the dimmed backdrop, pressing **Escape** (focus returns to ☰), and choosing a page link (the drawer closes on navigation). If the drawer is open and you press the browser **Back** button, the page changes and the drawer closes too. The page behind does not scroll while the drawer is open.
14. **Dashboard overview:** **Saved vehicles**, **Active bookings** (Pending…Charging) and **Completed rescues** show real counts with a **Live** badge; **Total spent** still shows `—` / **No data yet** (payments are not built). Each quick action opens its page (My vehicles opens the real garage; Book mobile charging opens the booking form — confirming there saves a `Pending` booking, with no Coming soon/estimate-only label), and **Edit profile** / **My Profile** open `/customer/profile`.
15. **My Profile — edit name and phone:** on `/customer/profile`, **Save changes** and **Reset** stay disabled until something changes. Change your name and phone (e.g. `+91 90000 55599`) and click **Save changes** → a green "Your profile has been updated." message appears, the topbar name and initials update immediately, and the change survives a page refresh (and appears in `ev_rescue_user` in Local Storage).
    - Invalid values (a one-letter name, a short phone) show inline messages without calling the server.
    - Enter a phone number already used by another account (create a second account if needed) → "An account with this phone number already exists." appears under the phone field and nothing is saved.
    - The email field is read-only and explains that email cannot be changed here yet.
16. **My Profile — change password:** on the same page, try:
    - Empty fields, a new password shorter than 8 characters, a new password equal to the current one, or a confirmation that does not match → inline browser messages.
    - Correct current password + new password + matching confirmation → "Password updated successfully. Use your new password next time you log in.", the fields clear, and **you stay signed in**. After logging out, the old password fails with "Invalid email or password." and the new password works.
    - A wrong current password → "Your current password is incorrect." under the field, and you remain signed in (this error does not log you out).
    - Note: your current browser session's token stays valid until it expires (stateless JWT) — log out to test the new password.
17. **Logout:** click **Log out** in the customer topbar → you return to `/` and the navbar shows **Log in / Sign up** again; Local Storage no longer has the token/user. (The public navbar's desktop/mobile **Log out**, the driver/admin placeholder **Log out** and the footer action behave the same.)

### My Vehicles (Phase 6)

18. **Empty garage:** log in as a new customer and open **My Vehicles** in the sidebar → a "No vehicles yet" empty state with **Add your first vehicle**. (If the API server is stopped, you instead see a load error with a **Try again** button.)
19. **Add a vehicle — validation:** click **Add your first vehicle** and submit the empty form → inline errors for vehicle type, connector, brand, model, battery and plate; nothing is saved. Press **Escape** → the dialog closes.
20. **Add a vehicle — quick-fill:** reopen the form, choose **Tata Nexon EV** in "Quick fill from a popular EV" → type/brand/model/battery/connector fill in (all still editable). Type the plate as `mh 12 ab 1234` and submit → "Vehicle added and set as your default.", the card shows the normalized plate `MH12AB1234` with a **Default** badge, and the Dashboard **Saved vehicles** count becomes 1.
21. **Second vehicle + default:** add an **Ather 450X** via quick-fill with a different plate (e.g. `KA05MN9013`) and tick **Make this my default vehicle** → it becomes the default and sorts first; the Tata card now shows **Make default** instead of the badge.
    - Reuse an existing active plate (your own or another account's) → "A vehicle with this number plate already exists." under the plate field; the dialog stays open with your entries kept.
22. **Edit + Make default:** on the Tata card click **Edit** → fields are pre-filled; change the battery to `44` and save → "Vehicle updated successfully." and the card shows `44 kWh`. Then click **Make default** on its card → it becomes the default again. Open **Edit** on the current default vehicle → the "Make this my default vehicle" checkbox is ticked and locked, with text explaining why.
23. **Delete:** click **Delete** on a vehicle → a confirmation dialog names the vehicle and plate. **Cancel** (or Escape) keeps it. Confirming removes the card with a "Vehicle deleted." message. If you delete your default vehicle while others remain, the dialog says which vehicle becomes the new default (the newest one) and the server message confirms it; deleting your only vehicle returns the garage to the empty state. A deleted vehicle's plate can be added again later.
24. **Privacy:** log in with a second customer account → their garage is empty and none of your vehicles appear. (The API-level ownership checks are in the Postman vehicle steps below.)

### Book Charging + pricing estimate (Phase 7)

Prerequisite: `npm run seed:pricing` has been run in `server/` (Step 3) and you are logged in as a customer who has at least one saved vehicle (Phase 6 steps). If estimates say "Charging prices are not set up yet", run the seed and retry — see Troubleshooting.

25. **Open Book Charging:** sidebar → **Book Charging** (`/customer/bookings/new`). The page says your price is calculated on the server and no payment is taken yet. Your **default vehicle is preselected** in the Vehicle dropdown (brand/model · plate · battery kWh · connector). Log in with a brand-new customer account instead → you see "You have no saved vehicles yet", a **Go to My Vehicles** button, and **Get my estimate** is disabled.
26. **Validation:** leave the percents empty and submit → inline errors. Enter current `80` and target `20` (or equal values) → "Target charge must be higher than the current charge." Enter `101` → range error. Nothing is sent to the server for browser-side failures.
27. **Location pin + geolocation:** the map (Leaflet/OpenStreetMap) starts at an all-India view. Click anywhere on the map → a pin drops and the text under the map shows its coordinates; drag the pin to fine-tune. Click **Use my current location** → the browser asks for permission: allow it and the pin moves to you (map zooms in); deny it (or if location is unavailable) → a friendly alert ("Location permission was denied… click the map to drop a pin") and **no** pin is invented. Typing in **Manual address (optional)** does not move the pin.
28. **Get an estimate (Standard):** with a 40.5 kWh vehicle (Tata Nexon EV), set current `20`, target `80`, leave service **Standard**, and click **Get my estimate** → the Price Estimation card (badged **Estimate only**) shows: 24.3 kWh needed, Base/visit fee ₹49.00, Charging (24.3 kWh × ₹18.00) ₹437.40, Distance fee ₹0.00 ("travel is charged once a van is assigned"), Subtotal ₹486.40, GST (18%) ₹87.55, **Estimated total ₹573.95**. (Your kWh/total differ if your vehicle's battery differs — energy needed is battery × (target − current)/100.)
29. **Estimate stays honest:** change the target to `90` → the estimate card disappears immediately (stale prices are cleared). Set it back to `80`, estimate again, then switch **Service type** to **Emergency** → the card clears; estimate again → an **Emergency surcharge ₹150.00** row appears and the total becomes **₹750.95** (for the 40.5 kWh example). Switch back to Standard if you like.
30. **Booking Summary + confirm:** click **Review booking summary** → `/customer/bookings/new/summary` shows your vehicle, charge levels + kWh needed, service type, address/map-pin coordinates and the same price breakdown, with a **Review before confirming** badge. Without a pin, **Confirm booking** shows "Please set a location pin…" and saves nothing. With a pin, click **Confirm booking** → you land on the new booking's detail page (`/customer/bookings/<id>`) with "Booking created successfully…" and status **Pending** at the server total (₹573.95 for the example above) — no payment was taken. Refreshing the summary page (or opening its URL directly) redirects back to the estimate form because the summary data is not persisted. **Back to the estimate form** returns you to the form (Emergency summary returns to the Emergency page).
31. **Emergency Charging page:** sidebar → **Emergency Charging** (`/customer/bookings/emergency/new`) → same form, but the Service type dropdown is preset to **Emergency and disabled**, with an Emergency badge in the header. Enter `20` → `80` on the 40.5 kWh vehicle and estimate → total **₹750.95** with the surcharge row, without touching the service type.
32. **Emergency confirm:** on the Emergency Charging page from step 31, estimate → **Review booking summary** → **Confirm booking** (pin required) → lands on the new Emergency booking's detail page with the ₹750.95-class total stored.

### Booking history, detail, cancel, reviews and help (Phase 8)

33. **My Bookings history + filter:** sidebar → **My Bookings** (`/customer/bookings`) lists your bookings newest first (vehicle, service, charge levels, energy, total, date, payment status). Use **Filter by status** (try `Pending`, then `Completed`, then `All`) → only matching cards show; a filter with no matches shows "No bookings with status … yet". A brand-new account sees the "No bookings yet" empty state with a **Book mobile charging** button. **View details** opens the booking.
34. **Booking Detail:** `/customer/bookings/<id>` shows the vehicle/charging/location sections, the stored price breakdown card, payment status (`Unpaid`), and a **Status timeline** starting with your `Pending` entry. Back via **← Back to My Bookings**. (Another customer's booking id, or a made-up id, shows the not-found error panel — try it in a second browser/login to confirm you cannot open someone else's booking.)
35. **Cancel a booking:** on a `Pending` detail page click **Cancel this booking** → confirmation modal with an optional reason. **Keep booking** closes it and changes nothing. Enter a reason (e.g. `Plans changed`) and confirm → status becomes **Cancelled**, the reason appears under Cancellation, the timeline gains a `Cancelled` entry, and the cancel button disappears. Refresh the page — it stays cancelled. Dashboard **Active bookings** drops by one.
36. **Reviews (needs a Completed booking):** no API can complete a booking yet (driver assignment arrives in a later phase), so for this manual test either (a) complete one in MongoDB Compass — open your `bookings` document and set `status` to `Completed` and `deliveredKwh` to e.g. `24.3` — or (b) skip to step 38 and test reviews after the driver phase. With a completed booking: sidebar → **Reviews** → it appears under "Completed bookings awaiting your review". Submit with no stars → "Choose a star rating." Pick 5 stars, add a comment, submit → success message, the booking leaves the awaiting list, and your review appears under **My reviews** and on the booking card/detail (Reviewed 5/5). The awaiting form for that booking is gone (one review per booking).
37. **Review gating on Detail:** open that completed booking's detail → **Your review** shows your saved stars/comment. On any non-completed booking's detail it instead says you can review once it is Completed, with no form.
38. **Help & Support complaint:** sidebar → **Help & Support** → submit the empty/too-short form → inline errors. Pick a topic, optionally choose a related booking, write a message of at least 10 characters (no passwords/card numbers) and submit → "Complaint submitted successfully. Our team will review it." and the message box clears. The contact card's email/phone/hours are labelled sample demo details.
39. **Dashboard counts:** back on **Dashboard overview**, Active bookings / Completed rescues / Saved vehicles show live counts matching your history (completed count rises only after a booking is completed); Total spent still shows `—` until payments exist.

### Driver panel (Phase 9)

Prerequisite: `npm run seed:driver` has been run (Step 3) so an approved test driver with an assigned van exists; log in with `DRIVER_EMAIL` + `DRIVER_PASSWORD`.

40. **Driver login + shell:** log in at `/login` → you land on `/driver/dashboard` inside the driver shell (dark sidebar on desktop; ☰ drawer on tablet/mobile, same open/close behaviour as the customer shell). The topbar shows the page name, your initials/name and **Log out**; **Back to website** returns to `/`. Opening `/driver/anything-unknown` returns to `/driver/dashboard`.
41. **Online toggle:** the availability card starts **Offline**. Click **Go online** → green **Online** pill, **Go offline** button and "You are now online." Click **Go offline** → back to Offline with its notice. (If approval/van problems exist, the server refusal is shown under the card — e.g. an unapproved profile or no assigned van; the seeded driver has both approval and VAN-001, so it succeeds.)
42. **Dashboard stats + van:** **Today's earnings**, **Total earnings**, **Completed bookings** and **Account status** reflect completed bookings assigned to you (₹0.00 / 0 for a fresh seed driver with no completed assignments; totals appear once bookings are completed and assigned in the lifecycle phase — Postman step 44 shows the API math with test data). The **Assigned service van** card shows van number, battery, connectors and van status; **Recent bookings** mirrors Booking History (empty text until assignments exist).
43. **Driver Profile:** sidebar → **My Profile** → read-only account (name/email/phone), licence number, Approved badge, availability, driver-since date, last shared location (seed location until you toggle with coordinates via API), lifetime recorded earnings, and the assigned van card. There is deliberately no edit form — licence/approval changes are admin work in a later phase.
44. **Booking History:** sidebar → **Booking History** → assigned bookings newest first, with the **Filter by status** dropdown (same behaviour as customer history). A fresh seed driver with no assignments sees the "No assigned bookings yet" empty state.
45. **Earnings page:** sidebar → **Earnings** → Today's earnings / Total earnings / Completed bookings / Profile-recorded total cards plus the completed-booking list (empty ₹0.00 state for a fresh seed driver). The page states payouts are not processed yet.
46. **Booking Requests placeholder:** sidebar → **Booking Requests** → amber **Coming soon** badge, planned-features list, "This page is a placeholder." note and **Back to dashboard** / **View booking history** buttons. No requests are shown because accepting jobs is not built yet — do not mistake an empty flow for a bug.
47. **Role guards:** while logged in as the driver, open `/customer/dashboard` or `/admin/dashboard` → redirected to `/driver/dashboard`. While logged in as a customer, open `/driver/dashboard` → redirected to `/customer/dashboard`. Logging out (topbar) returns to `/` with Log in/Sign up restored.

---

## How to test — with Postman

1. Start the API server (Step 4, Terminal 1) and check <http://localhost:5000/api/health> shows `"db": "connected"` and `"success": true`.
2. Open Postman → create a Collection (e.g. **EV Rescue Auth**) and add a collection variable `baseUrl` = `http://localhost:5000/api` (Variables tab). Add another variable `token` (leave it empty for now) and use `{{baseUrl}}` / `{{token}}` below.
3. **Register (customer):** new request `POST {{baseUrl}}/auth/register` → **Body → raw → JSON**:
   ```json
   {
     "name": "Asha Sharma",
     "email": "asha@example.com",
     "phone": "+91 98765 43210",
     "password": "AshaRescue#2026"
   }
   ```
   Send → **201 Created**:
   ```json
   {
     "success": true,
     "message": "Account created successfully.",
     "data": {
       "token": "<jwt>",
       "user": {
         "id": "...",
         "name": "Asha Sharma",
         "email": "asha@example.com",
         "phone": "+919876543210",
         "role": "customer",
         "isActive": true,
         "lastLoginAt": null,
         "createdAt": "...",
         "updatedAt": "..."
       }
     }
   }
   ```
   Copy `data.token` into the `token` collection variable (or add this to the request's **Tests** tab to save it automatically):
   ```js
   const body = pm.response.json()
   pm.test('201 created', () => pm.response.to.have.status(201))
   pm.test('password never returned', () => pm.expect(JSON.stringify(body)).to.not.include('password'))
   pm.collectionVariables.set('token', body.data.token)
   ```
4. **Duplicate checks:** send the same request again with a different phone → **409** with `errors: [{ "field": "email", ... }]`. Change the email but keep the same phone → **409** with a `phone` error. Spaces, dashes and upper/lower case are normalized, so `+91 98765 43210` and `+919876543210` are treated as the same number.
5. **Role injection rejected:** send a new email + phone but add `"role": "admin"` to the body → **422** with `"Public sign-up is for customer accounts only."` (a supplied role must be `"customer"`). Omitting `role` always creates a customer.
6. **Validation errors:** send an invalid email, short password, too-short name or bad phone → **422** with `success: false` and `errors: [{ field, message }]`. Sending malformed JSON (delete a closing brace) → **400**.
7. **Login:** `POST {{baseUrl}}/auth/login` → raw JSON:
   ```json
   { "email": "asha@example.com", "password": "AshaRescue#2026" }
   ```
   → **200** with `data.token` and `data.user` (copy the token into `token`). Test a wrong password and an unknown email → both return **401** with the same message `"Invalid email or password."` and `code: "INVALID_CREDENTIALS"`.
8. **Current user:** `GET {{baseUrl}}/auth/me` → **Authorization** tab → type **Bearer Token** → `{{token}}` (this sends `Authorization: Bearer <token>`). Send → **200** with `success: true` and `data.user` (no `passwordHash`). Send without a token → **401** `UNAUTHORIZED`. Change one character of the token → **401** `INVALID_TOKEN`.
9. **Admin login:** after `npm run seed:admin`, log in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` through `POST /auth/login` → `data.user.role` is `"admin"`. Calling `GET /auth/me` with that token returns **200**. (Admin-only endpoints arrive in later phases; when they do, a customer token will get **403** from the `authorize` middleware.)
10. **Deactivated account (optional):** in MongoDB Atlas/Compass set `isActive: false` on the test user. Login returns **403 ACCOUNT_INACTIVE**; `GET /auth/me` with the old token returns **401 ACCOUNT_INACTIVE**. Set `isActive: true` again to continue.
11. **Rate limiting:** send `POST /auth/login` with a wrong password repeatedly. After 10 failed attempts within 15 minutes from the same IP, the next request returns **429**:
    ```json
    { "success": false, "message": "Too many failed login attempts. Please wait a few minutes and try again.", "code": "RATE_LIMITED" }
    ```
    Check the `RateLimit` / `RateLimit-Policy` response headers. Successful logins do not count toward the limit. Register is limited to 20 requests per hour per IP (21st → **429**). Counters are in memory: restarting the dev server resets them.
12. **Unknown API route:** `GET {{baseUrl}}/nope` → **404** `{ "success": false, "message": "Route not found: GET /api/nope", "code": "NOT_FOUND" }`.

### Profile and password (Phase 5 — `/api/users`)

Use the customer's `{{token}}` from step 3 or 7 in the **Authorization → Bearer Token** tab for every request below. Without a token each one returns **401 UNAUTHORIZED**.

13. **Read current profile:** `GET {{baseUrl}}/auth/me` → **200** with your user (remember the current phone/email for the next step).
14. **Update own profile:** new request `PUT {{baseUrl}}/users/profile` → raw JSON:
    ```json
    { "name": "Asha Sharma", "phone": "+91 90000 55599" }
    ```
    Send → **200**:
    ```json
    {
      "success": true,
      "message": "Profile updated successfully.",
      "data": { "user": { "id": "...", "name": "Asha Sharma", "email": "asha@example.com", "phone": "+919000055599", "role": "customer", "isActive": true, "lastLoginAt": "...", "createdAt": "...", "updatedAt": "..." } }
    }
    ```
    - The phone is stored normalized (spaces/dashes removed, same format rule as signup). `GET {{baseUrl}}/auth/me` now returns the new values, and logging in with the unchanged email + password still works.
    - Send a name shorter than 2 characters or a phone with too few digits → **422** with an `errors` entry for that field.
    - Send a phone that already belongs to another account → **409** `DUPLICATE_VALUE` with `errors: [{ "field": "phone", "message": "An account with this phone number already exists." }]`; your name/phone stay unchanged.
    - Try to change a read-only field, e.g. `{ "name": "Asha Sharma", "phone": "+91 90000 55599", "email": "new@example.com" }` (also `role`, `isActive`, `password`, `passwordHash`) → **422** `VALIDATION_ERROR` with the message `"You can only update your name and phone number."` and nothing is saved.
15. **Change password — wrong current password:** `PUT {{baseUrl}}/users/change-password` → raw JSON:
    ```json
    { "currentPassword": "WrongPassword#1", "newPassword": "AshaNewPass#2026" }
    ```
    → **400** `CURRENT_PASSWORD_INCORRECT` with `errors: [{ "field": "currentPassword", "message": "Your current password is incorrect." }]`. Note it is **400, not 401**, on purpose so the web app keeps you signed in; your existing `{{token}}` still works.
16. **Change password — validation:** try `newPassword` shorter than 8 characters, or the same as `currentPassword` → **422** with a `newPassword` error. Missing fields → **422**.
17. **Change password — success:** `PUT {{baseUrl}}/users/change-password` → raw JSON:
    ```json
    { "currentPassword": "AshaRescue#2026", "newPassword": "AshaNewPass#2026" }
    ```
    → **200** `{ "success": true, "message": "Password updated successfully. Use your new password next time you log in." }`. The stored hash is a new bcrypt hash (12 rounds) and the plain password is never stored or returned.
    - `POST {{baseUrl}}/auth/login` with the **old** password → **401 INVALID_CREDENTIALS**.
    - `POST {{baseUrl}}/auth/login` with the **new** password → **200** with a fresh token.
    - The token issued before the change still works until it expires (stateless JWT — see `docs/ARCHITECTURE.md` section 10.1).
18. **Server is the gate:** `PUT /api/users/profile` always edits the account that owns the token — there is no `:id` parameter, so a customer cannot edit someone else's profile, and both endpoints work for any logged-in role (customer, driver, admin).

### Vehicles (Phase 6 — `/api/vehicles`)

Vehicle routes are **customer-only**: use a customer `{{token}}` in **Authorization → Bearer Token**. No token → **401**; a driver/admin token → **403**. For step 24 you also need a second customer's token: repeat step 3 with a different email/phone and save that token in a new collection variable `tokenB` (keep your first customer's token in `token`).

19. **List (empty) + create first vehicle:** `GET {{baseUrl}}/vehicles` → **200** `{ "success": true, "data": { "vehicles": [] } }`. Then `POST {{baseUrl}}/vehicles` → raw JSON:
    ```json
    { "vehicleType": "car", "brand": "Tata", "model": "Nexon EV", "batteryCapacityKwh": 40.5, "connectorType": "CCS2", "plateNumber": "mh 12 ab-1234" }
    ```
    Send → **201** `"Vehicle added and set as your default."` with `data.vehicle` where `plateNumber` is normalized to `"MH12AB1234"`, `isDefault` is `true`, and there is **no** `owner`, `isActive` or `__v` field. Copy `data.vehicle.id` into a collection variable `vehicleId`. `GET {{baseUrl}}/vehicles` now lists it.
20. **Duplicate plate:** send the same POST again (any spacing/case variant of the plate) → **409**:
    ```json
    { "success": false, "message": "A vehicle with this number plate already exists.", "errors": [{ "field": "plateNumber", "message": "A vehicle with this number plate already exists." }], "code": "DUPLICATE_VALUE" }
    ```
    The same plate is also rejected for the **second** account (`{{tokenB}}`) — plates are unique across all active vehicles, not just per owner.
21. **Second vehicle becomes the only default:** `POST {{baseUrl}}/vehicles`:
    ```json
    { "vehicleType": "scooter", "brand": "Ather", "model": "450X", "batteryCapacityKwh": 3.7, "connectorType": "Type2", "plateNumber": "KA05MN9013", "isDefault": true }
    ```
    → **201** with `isDefault: true`. Copy its id into `vehicle2Id`. `GET {{baseUrl}}/vehicles` → the Ather first, exactly one `isDefault: true`.
22. **Validation:** each of these → **422** with a matching `errors[].field` (nothing is saved): `vehicleType: "truck"`; `brand: "T"`; missing `model`; `batteryCapacityKwh: 0.4`, `301`, `"abc"` or `true`; `connectorType: "Type3"`; `plateNumber: "MH12"`; `isDefault: "yes"`. Also try sending server-owned fields — `{ ..., "owner": "<any id>" }` or `{ ..., "isActive": false }` → **422** ("Vehicle owner is set from your login…" / "Vehicle active status cannot be changed here."). A numeric **string** battery such as `"3.7"` is accepted and returned as the number `3.7`.
23. **Update + default rules:** `PUT {{baseUrl}}/vehicles/{{vehicleId}}` with the full vehicle body but `batteryCapacityKwh: 44` → **200** "Vehicle updated successfully." (saving with its own unchanged plate is fine). `PUT {{baseUrl}}/vehicles/{{vehicle2Id}}` (the current default) with `"isDefault": false` → **422** on `isDefault` ("At least one vehicle must stay your default…"). `PATCH {{baseUrl}}/vehicles/{{vehicleId}}/default` (no body needed) → **200** "Tata Nexon EV is now your default vehicle."; a following list shows exactly one default.
24. **No IDOR:** switch the Authorization token to `{{tokenB}}` (the second customer). `GET`, `PUT` (full valid body), `PATCH .../default` and `DELETE` on `{{vehicleId}}` → all **404** `{ "success": false, "message": "Vehicle not found.", "code": "VEHICLE_NOT_FOUND" }`, and `GET {{baseUrl}}/vehicles` stays empty. A made-up id (`/vehicles/not-an-id`, `/vehicles/64b64c000000000000000000`) gives the same 404. Restore `{{token}}`. (A driver or admin token gets **403** on every vehicle route.)
25. **Delete + default promotion + plate reuse:** with `{{token}}`, make sure `{{vehicleId}}` is the default (step 23), then `DELETE {{baseUrl}}/vehicles/{{vehicleId}}` → **200**; the message names the new default (the Ather) and `data.defaultVehicleId` equals `{{vehicle2Id}}`. `GET {{baseUrl}}/vehicles/{{vehicleId}}` → **404**. Re-sending the step-19 POST (same plate `MH12AB1234`) now succeeds → **201** (copy the new `data.vehicle.id` back into `vehicleId`). Finally `DELETE {{baseUrl}}/vehicles/{{vehicle2Id}}` (not the default) → **200** `"Vehicle deleted."` with `data.defaultVehicleId: null`, and the remaining default is unchanged.

### Pricing + estimate (Phase 7 — `/api/pricing`, `/api/bookings/estimate`)

Prerequisite: the default price list is seeded (`npm run seed:pricing` in `server/`, Step 3). Estimates are **customer-only** and **save nothing** (they never create a booking document): use `{{token}}` below; no token → **401**, a driver/admin token → **403**. The examples use the 40.5 kWh Tata from step 19 (`{{vehicleId}}`, re-created in step 25).

26. **Seed + active pricing:** in `server/` run `npm run seed:pricing` → creates/updates and activates "Standard charging" (base ₹49, ₹18/kWh, ₹12/km after 5 free km, ₹150 emergency surcharge, GST 18%). Running it again restores the same defaults (idempotent). Then `GET {{baseUrl}}/pricing/active` (Bearer `{{token}}`) → **200** with `data.pricing` showing those rates and `isActive: true` (no `__v`). Without a token → **401**. `GET {{baseUrl}}/pricing/active?serviceType=roadside` → **400** `PRICING_NOT_CONFIGURED` (no roadside list is seeded yet); `?serviceType=bogus` → **422**.
27. **Standard estimate:** `POST {{baseUrl}}/bookings/estimate` (Bearer `{{token}}`) → raw JSON:
    ```json
    { "vehicleId": "{{vehicleId}}", "currentPercent": 20, "targetPercent": 80, "serviceType": "standard", "distanceKm": 0 }
    ```
    Send → **200** `"Estimate calculated."` with `data.estimate`:
    ```json
    {
      "requiredKwh": 24.3, "chargingCost": 437.4, "distanceFee": 0, "emergencySurcharge": 0,
      "baseFee": 49, "subtotal": 486.4, "gstPercent": 18, "gstAmount": 87.55,
      "totalAmount": 573.95, "currency": "INR", "serviceType": "standard",
      "vehicle": { "brand": "Tata", "model": "Nexon EV", "plateNumber": "MH12AB1234", "batteryCapacityKwh": 40.5 },
      "saved": false
    }
    ```
    (Other fields: `chargeableKm`, `freeKm`, `perKwhRate`, `perKmRate`, `isEmergency: false`, `pricingId`, `vehicleId`, plus the full vehicle summary.) The battery size comes from the saved vehicle — try `"currentPercent": 0, "targetPercent": 100` → 40.5 kWh needed, total ₹918.04. Numeric strings (`"20"`) are accepted and returned as numbers.
28. **Emergency + distance:** same request with `"serviceType": "emergency"` → `emergencySurcharge: 150`, `subtotal: 636.4`, `gstAmount: 114.55`, `totalAmount: 750.95`, `isEmergency: true`. With `"distanceKm": 9` (API-only for now; the web form always sends `0` because no van is assigned yet) → `chargeableKm: 4`, `distanceFee: 48`, standard total ₹630.59. `distanceKm: 5` → fee ₹0 (within free km).
29. **Validation + ownership + ignored prices:** each → **422** with the named `errors[].field`: target ≤ current (e.g. 50→50 or 90→80 → `targetPercent`); `currentPercent: -1` or `targetPercent: 101` (range); `currentPercent: "abc"` or `true`; missing `currentPercent`/`vehicleId`; `serviceType: "express"`; `distanceKm: -1` or `1001`. Estimating with the **second** account's vehicle (`{{tokenB}}` + its vehicle id, or `{{token}}` + `{{vehicle2Id}}`) → **404** `VEHICLE_NOT_FOUND`, as do a malformed id (`not-an-id`) and a deleted vehicle. Adding fake money fields (`"totalAmount": 1, "chargingCost": 1`) changes nothing — the server total is still ₹573.95.
30. **No active pricing (optional):** in MongoDB Compass set `isActive: false` on the "Standard charging" document in `pricings`, then repeat step 27 → **400** `{ "success": false, "message": "Charging prices are not set up yet…", "code": "PRICING_NOT_CONFIGURED" }`. Restore by running `npm run seed:pricing` again (or set `isActive: true`) → step 27 returns **200**. Note: calling estimate any number of times creates **no** booking documents (check your count with step 31 before/after).

### Bookings, reviews, notifications and complaints (Phase 8)

Continue with `{{token}}` (first customer) and `{{tokenB}}` (second customer from step 24) and `{{vehicleId}}` (the re-created 40.5 kWh Tata). No token → **401**; driver/admin tokens get **403** on customer-only routes (create/my/reviews/complaints) but may view a booking only when assigned driver (none can be assigned until the driver phase) or admin.

31. **Create a booking (server repriced):** `POST {{baseUrl}}/bookings` → raw JSON:
    ```json
    { "vehicleId": "{{vehicleId}}", "currentPercent": 20, "targetPercent": 80, "serviceType": "standard",
      "location": { "lat": 18.5204, "lng": 73.8567, "address": "MG Road, Pune" },
      "totalAmount": 1, "status": "Completed", "paymentStatus": "paid" }
    ```
    Send → **201** `"Booking created successfully."` with `data.booking`: `status: "Pending"`, `driver: null`, `paymentStatus: "unpaid"`, `deliveredKwh: null`, `currentBattery: 20`, `targetBattery: 80`, `requiredKwh: 24.3`, the location echoed, `priceBreakdown.totalAmount: 573.95` and `totalAmount: 573.95` (your injected `1`/`Completed`/`paid` were ignored), `statusHistory` with one `Pending` entry, and a vehicle summary. Copy `data.booking.id` into collection variable `bookingId`. Create a second (emergency) booking the same way with `"serviceType": "emergency"` → total ₹750.95; save its id as `booking2Id`.
32. **Create validation + ownership:** each → **422** with the named field: target ≤ current (`targetPercent`); `lat: 91` (`location.lat`); `lng: -181` (`location.lng`); missing `location` (`location.lat`); `serviceType: "express"`; `targetPercent: 101`; address over 200 chars (`location.address`). Using the other account's vehicle id → **404** `VEHICLE_NOT_FOUND`.
33. **My bookings + filter:** `GET {{baseUrl}}/bookings/my` → **200** your two bookings newest first (each with vehicle summary and `review: null`). `?status=Pending` → both; `?status=Completed` → empty; `?status=Bogus` → **422** (`status` field). With `{{tokenB}}` → empty list (no leak).
34. **Detail access:** `GET {{baseUrl}}/bookings/{{bookingId}}` with `{{token}}` → **200** full booking incl. `statusHistory` and `priceBreakdown`. With `{{tokenB}}` → **404** `BOOKING_NOT_FOUND`; `/bookings/not-an-id` → **404**; a driver token (create one as in browser step 11, then log in) → **404** while unassigned; an admin token (seeded admin login) → **200**.
35. **Cancel rules:** `PUT {{baseUrl}}/bookings/{{booking2Id}}/cancel` with `{{tokenB}}` → **404**. With `{{token}}` and body `{ "reason": "Plans changed" }` → **200** `"Booking cancelled successfully."`, `status: "Cancelled"`, `cancellation.reason` stored, history now has Pending + Cancelled entries. Repeat the cancel → **409** `BOOKING_NOT_CANCELLABLE`.
36. **Reviews (needs Completed):** `POST {{baseUrl}}/reviews` with `{ "bookingId": "{{bookingId}}", "rating": 5 }` while still `Pending` → **400** `BOOKING_NOT_COMPLETED`. No completion API exists yet (booking lifecycle phase), so for this test complete it in MongoDB Compass: open the `bookings` document and set `status` to `Completed` (optionally `deliveredKwh: 24.3`). Then: rating `6` or `4.5` → **422** (`rating`); with `{{tokenB}}` → **404**; valid `{ "bookingId": "{{bookingId}}", "rating": 5, "comment": "On time and friendly" }` → **201** with `data.review` (copy its id if you like). Repeat the valid review → **409** ("You have already reviewed this booking."). `GET {{baseUrl}}/bookings/{{bookingId}}` now includes `review: { rating: 5, comment: … }`, and `GET {{baseUrl}}/reviews/my` lists it with a booking/vehicle summary. Cancelling the completed booking → **409** (also covers the assigned-driver `403`: set `driver` to a driver user's id in Compass, then try cancel with that driver's token → **403**; restore afterwards if needed).
37. **Notifications:** `GET {{baseUrl}}/notifications` with `{{token}}` → **200** newest first incl. "Booking received" (×2) and "Booking cancelled" titles, plus `unreadCount ≥ 3`; `?unread=true` returns only unread ones. With `{{tokenB}}` → empty + `unreadCount: 0`. With the seeded admin token → a "New booking request" notification per booking created in step 31.
38. **Complaints:** `POST {{baseUrl}}/complaints` (Bearer `{{token}}`):
    ```json
    { "category": "booking", "message": "The van never arrived and nobody called me back!", "bookingId": "{{bookingId}}" }
    ```
    → **201** with `data.complaint` (`status: "open"`). Bad category → **422** (`category`); message under 10 chars → **422** (`message`); a booking id that is not yours (or made up) → **404**; a driver token → **403**. Afterwards `GET {{baseUrl}}/notifications` with the admin token includes "New support complaint".

### Driver panel (Phase 9 — `/api/drivers/me*`)

Prerequisite: `npm run seed:driver` in `server/` (Step 3; needs `DRIVER_PASSWORD` in `server/.env`, with `DRIVER_EMAIL` defaulting to `driver@evrescue.test`). Log in via `POST {{baseUrl}}/auth/login` with that email/password and save the token as collection variable `driverToken`. All routes below are **driver-only**: no token → **401**, customer/admin token → **403**.

39. **Seed + profile:** run `npm run seed:driver` twice → first run creates, second updates (idempotent; exactly one driver user/profile/van). Set `DRIVER_EMAIL` to an existing customer's email and run it → exit `1` with "already exists with role \"customer\"" (the seed refuses to promote accounts; reset the variable afterwards). `GET {{baseUrl}}/drivers/me` (Bearer `{{driverToken}}`) → **200** `data.driver` with `isApproved: true`, `status: "offline"`, your licence number, seed `currentLocation`, `user` summary (name/email/phone/role — no password fields) and `van` summary (`VAN-001`, battery, connectors, `status: "available"`).
40. **Toggle online/offline:** `PATCH {{baseUrl}}/drivers/me/status` with `{ "status": "online", "lat": 18.53, "lng": 73.86 }` → **200** "You are now online.", `status: "online"` and the location saved. `{ "status": "offline" }` → **200** "You are now offline." Bad inputs → **422**: `status: "busy"` (`status` field), `lat` without `lng`, `lat: 95`. A driver with **no van** (create one in Compass: driver-role user + `drivers` document, no van) gets **400** `NO_VAN_ASSIGNED` going online but **200** going offline; an **unapproved** driver (`isApproved: false`) gets **403** `DRIVER_NOT_APPROVED`; a driver whose van is `maintenance`/`busy` gets **409** `VAN_NOT_AVAILABLE`. A driver-role login with **no profile document** gets **404** `DRIVER_NOT_FOUND` from every `/me` route.
41. **Earnings:** `GET {{baseUrl}}/drivers/me/earnings` → **200** `{ dailyEarnings, totalEarnings, storedTotalEarnings, completedBookings, completedToday }` computed from `Completed` bookings whose `driver` is this driver (completion time = the `Completed` history entry). A fresh seed driver → all zeros. To see non-zero numbers before the lifecycle phase, assign + complete test bookings in Compass (set `driver` to the driver user's id, `status: "Completed"`, add a `Completed` history entry with today's/yesterday's `changedAt`): today's booking counts in `dailyEarnings`/`completedToday`, yesterday's only in `totalEarnings`/`completedBookings` (e.g. ₹573.95 today + ₹578.91 yesterday → daily 573.95, total 1152.86). `storedTotalEarnings` is the profile counter (0 until completion finalisation exists).
42. **History:** `GET {{baseUrl}}/drivers/me/history` → assigned bookings newest first with vehicle/review summaries; `?status=Completed` filters; `?status=Bogus` → **422**. Fresh seed driver → empty list.
43. **No job-flow endpoints yet:** there are intentionally no accept/status/assign routes in Phase 9 (Booking Requests is a UI placeholder). `GET {{baseUrl}}/drivers/me` with a customer token → **403** proves the panel is driver-gated.

---

## Optional checks

```powershell
cd "D:\EV - Rescue\server"
npm run seed:admin
npm run seed:pricing
npm run seed:driver

cd "D:\EV - Rescue\client"
npm run lint
npm run build
```

- `GET http://localhost:5000/api/health` → `200` with `success: true` and `data.db` = `"connected"` (or `"disconnected"` if MongoDB is not reachable).
- Socket.IO is attached to the same server but no page uses it yet; it logs `[socket] client connected: …` in Terminal 1 when a client connects in a later phase.

---

## Stopping the apps

Press `Ctrl + C` in each terminal.

---

## Troubleshooting (Windows)

| Problem | Fix |
|---|---|
| `npm : File … npm.ps1 cannot be loaded because running scripts is disabled` | Run once in PowerShell: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, then reopen the terminal (or use Command Prompt). |
| Port 5000 already in use (`EADDRINUSE`) | Find it: `Get-NetTCPConnection -LocalPort 5000 -State Listen \| Select-Object OwningProcess`, then stop it: `Stop-Process -Id <pid>`. Or change `PORT` in `server/.env` and update `VITE_API_URL` + `VITE_SOCKET_URL` in `client/.env`. |
| Signup/login returns `500 AUTH_NOT_CONFIGURED` | `JWT_SECRET` in `server/.env` is missing or still the placeholder. Generate a real secret, save `.env`, and restart the server. |
| Auth requests fail and the browser shows "Cannot reach the API server…" | Terminal 1 is not running, or `client/.env` `VITE_API_URL` does not match the server `PORT`. Start the server / fix the URL and restart Vite. |
| Login or signup returns 500 / database errors | Check `MONGO_URI` in `server/.env` and that Atlas allows your current IP. `GET /api/health` should say `"db": "connected"`. |
| `npm run seed:admin` fails | Fill `MONGO_URI`, `ADMIN_EMAIL`, `ADMIN_PHONE`, `ADMIN_PASSWORD` in `server/.env`; replace the placeholder password (min 8 chars); use an email that is not an existing customer/driver. |
| Estimate says "Charging prices are not set up yet" / `400 PRICING_NOT_CONFIGURED` | The default price list has not been seeded (or was deactivated). In `server/` run `npm run seed:pricing`, then retry. `GET /api/pricing/active` with your token shows the same error until a list is active. |
| `npm run seed:pricing` fails | It needs the same database connection as the API: check `MONGO_URI` in `server/.env` and Atlas IP access (`GET /api/health` → `"db": "connected"`). |
| `npm run seed:driver` fails / driver login wrong password | Set a real `DRIVER_PASSWORD` (8+ chars, not the placeholder) in `server/.env`, check `MONGO_URI`, and log in with the same `DRIVER_EMAIL`/`DRIVER_PASSWORD` — the script never prints the password. "already exists with role …" means that email belongs to a customer/admin: pick a different `DRIVER_EMAIL`. Re-running the seed updates the same test driver/van. |
| Driver toggle says not approved / no van assigned / van not available | Going online needs `isApproved: true` **and** an active assigned van that is not `maintenance`/`busy` (server `403`/`400`/`409`). The seed driver satisfies all three; manually created driver users need a `drivers` document (and van) first — otherwise every `/drivers/me` route answers `404 DRIVER_NOT_FOUND`. There is no admin approval screen yet. |
| Driver earnings/history are ₹0 / empty | Correct for a fresh seed driver: earnings and history come from bookings **assigned to that driver** (`driver` = their user id) that are `Completed`. Nothing assigns/completes bookings via API until the lifecycle phase — see Postman step 41 to simulate with Compass test data. |
| Booking Requests page shows no jobs | Expected in Phase 9: it is a labelled placeholder for the later job-pool/accept phase. Drivers can still toggle availability and view profile/earnings/history. |
| Login returns `429 RATE_LIMITED` while testing | You hit the rate limit (10 failed logins / 15 min per IP, or 20 registrations / hour). Wait, or restart the dev server to reset the in-memory counters. |
| Browser console shows a CORS error | Open the client at exactly `http://localhost:5173` (not `127.0.0.1:5173`) so it matches `CLIENT_URL`. |
| Refreshing a route like `/pricing` or `/customer/dashboard` returns 404 on a deployed host | Client-side routing needs the host to rewrite unknown paths to `index.html`. `npm run dev` and `npm run preview` already do this. |
| Refreshing logs me out | The saved session is verified with `GET /api/auth/me` on load — make sure Terminal 1 is running and reachable. |
| Changing my password in My Profile says "Your current password is incorrect." but I am sure it is right | Make sure you are typing the current password (not the new one) and that Caps Lock is off. The error returns HTTP 400 on purpose so your session stays signed in — it does not log you out and does not use up the login rate limit. |
| "An account with this phone number already exists." / 409 on My Profile | Another account already has that phone number (spaces, dashes and `+` formatting are normalized). Use a different number — your other profile changes are not saved. |
| I changed my password and my old password still works somewhere | Existing sign-in tokens are stateless JWTs and stay valid until they expire (`JWT_EXPIRES_IN`). Log out and log back in to use the new password; the old password no longer works for new logins. Changing a password does not sign out other devices yet (token revocation is a later-phase item). |
| Topbar shows a different name / phone than My Profile after editing | The topbar reads the user saved by `AuthContext` (`updateUser`); save the profile form again or refresh — a refresh re-checks `/api/auth/me`. If the API server was restarted mid-edit, the save fails and the old values remain. |
| A sidebar link says "Coming soon" | Those customer pages (Roadside Help, My Requests, Charging Stations, Notifications) are deliberate placeholders for later phases — the sidebar link works so the navigation shell is complete. (My Vehicles, booking confirm/history/detail, Reviews and Help are real; the Notifications page is still a placeholder even though its data/API exist.) |
| Estimate fails with "Vehicle not found." | The estimate only uses **your own active** saved vehicles. Re-pick the vehicle on the form (a deleted vehicle, or another account's vehicle id sent via Postman, answers the same `404`). If your garage is empty, add a vehicle in My Vehicles first. |
| My estimate disappeared after I changed a field | On purpose: changing vehicle, percents or service type clears the old estimate so a stale total is never shown. Press **Get my estimate** again. (Changing only the address or map pin keeps the estimate — location does not affect the price yet.) |
| Confirm booking says "Please set a location pin…" | Booking creation requires a map pin (lat/lng), unlike the estimate. Go back to the form, click the map (or use your current location), re-estimate if needed, then confirm. A typed address alone is not enough yet. |
| Cancel fails / there is no Cancel button | Cancellation is only allowed while `Pending` or `Accepted` — the API answers `409 BOOKING_NOT_CANCELLABLE` afterwards (and the detail page hides the button). Double-cancelling also returns `409`. |
| Booking detail says it could not be found | You can only open your own bookings (plus assigned drivers/admins). Another customer's, a deleted or a made-up id all answer the same `404` on purpose. Check you are logged in with the account that created it. |
| Reviews page says "Nothing to review yet" | Reviews need a `Completed` booking, and no API completes bookings until the driver phase. For manual testing you can set a booking's `status` to `Completed` in MongoDB Compass (see browser step 36); otherwise wait for that phase. |
| "You can only review a completed booking" / already reviewed | The first is the `400` above; the second is the one-review-per-booking rule (`409`). Your submitted review shows on the booking detail and under My reviews — it cannot be edited or submitted twice. |
| Summary sends me back to the form on refresh | Expected: the summary data lives only in router state (the estimate is not persisted). Reach the summary via **Review booking summary** after estimating; once confirmed, the booking itself is permanent under My Bookings. |
| Distance fee is ₹0.00 in my estimate/booking | Expected until vans exist: no van is assigned at estimate/creation time, so there is no server-known travel distance to charge for. Travel beyond the first 5 free km is added in a later phase when a van is assigned (the estimate API accepts `distanceKm` for that). |
| "Use my current location" does nothing / says permission denied | Geolocation needs permission and a secure context (`https` or `localhost`). Allow location for the site, or just click/drag on the map — the picker never invents a fallback pin. If the map tiles are blank, check your internet connection; the estimate itself does not need the map. |
| Booking Summary sends me back to the form | The summary keeps its (unconfirmed) data in router state, so refreshing it or opening the URL directly has no estimate to show and redirects to Book Charging. Reach it via **Review booking summary** after estimating; confirmed bookings are permanent under My Bookings. |
| Distance fee is ₹0.00 in my estimate | Expected in Phase 7: no van is assigned yet, so there is no server-known travel distance to charge for. Travel beyond the first 5 free km is added in a later phase when a van is assigned (the estimate API accepts `distanceKm` for that). |
| "A vehicle with this number plate already exists." when adding a vehicle | That plate belongs to an active vehicle (yours or another customer's — plates are unique across accounts, spaces/dashes/case ignored). Use the correct plate for this vehicle; a deleted vehicle's plate becomes available again. |
| My Vehicles page is empty but I created vehicles in Postman | The page lists the vehicles of the account in your browser token. Log in (in Postman and the browser) with the **same** customer account, and check you did not switch `{{token}}`/`{{tokenB}}` in Postman. |
| I cannot uncheck "Make this my default vehicle" | When editing your current default vehicle the checkbox is locked on purpose — the garage always keeps one default. Mark another vehicle as default first (its card's **Make default**, or tick the box while adding/editing that other vehicle). |
| Saved vehicles / booking counts on the Dashboard still show "—" | The counts load from `GET /api/vehicles` and `GET /api/bookings/my`; make sure Terminal 1 (API) is running and reachable, then refresh. Total spent legitimately stays at `—` until payments exist. |
| Notifications sidebar page says "Coming soon" but Postman shows notifications | Correct for now: notifications are saved in the database and listable via `GET /api/notifications` (with `unreadCount`), but the bell/page UI is a later phase. Booking/complaint actions still create the records. |
| Escape does not close the mobile drawer / focus jumps somewhere unexpected | Click inside the drawer first, then press Escape (focus returns to the ☰ button). The drawer also closes via ✕, the backdrop, choosing a link, or the browser Back button. |
| Health shows `"db": "disconnected"` with `MONGO_URI` set | Read the `[db] MongoDB connection failed: …` line in Terminal 1. Common causes: wrong password / special characters not URL-encoded, your current IP not whitelisted in Atlas **Network Access**, or the cluster is paused. |
| `npm audit` reports 2 moderate issues in `server/` | They come from `nodemon` (development-only file watcher) via `minimatch`; production dependencies report 0 vulnerabilities (`npm audit --omit=dev`). Do not run `npm audit fix --force` — it would downgrade nodemon. |

---

## Notes for the next phases

- Public sign-up is **customer-only**. Driver logins come from `npm run seed:driver` (or later admin-created accounts); admin approval/van-assignment screens and admin user management are planned for later phases (see `AGENTS.md` → **Status**). Email changing, password reset and token revocation are not built yet.
- Inside the customer shell, Dashboard overview, My Profile, My Vehicles, the Book/Emergency Charging flow (estimate → confirm → history/detail/cancel), Reviews and Help & Support are real; the other customer pages are labelled **Coming soon** placeholders until their tools are built in later phases (next: the sample charging-station map, then the booking lifecycle). The admin dashboard is still an honest **Placeholder dashboard** screen.
- Bookings are saved as `Pending` with a server price snapshot and `paymentStatus: 'unpaid'` — no van is assigned, no status beyond Pending/Cancelled is reachable via API yet, no payment is taken, and travel (distance fee) is ₹0 until van assignment. Notifications are database records with an API list (no bell UI or live push yet), and prices are seeded with `npm run seed:pricing`.
- The driver panel covers availability/profile/earnings/history only: going online needs approval + an available assigned van, earnings are computed totals (not payouts), and Booking Requests/job acceptance/status advancement arrive in the lifecycle phase.
- Vehicles are customer-only today: there is no admin/driver view of a customer's garage yet, and deleting a vehicle that a future active booking uses will be blocked when bookings arrive.
- An already-issued JWT stays valid until it expires, including after a password change (stateless JWT, no revocation list yet).
- Images/uploads are not planned; maps will use Leaflet + OpenStreetMap tiles, and sample charging stations will be clearly labelled as simulated data.
- Payments will use **Razorpay TEST mode only**; prices will always be calculated on the server, never trusted from the frontend.
- The public site's Contact form stays a labelled demo until a message backend exists.
