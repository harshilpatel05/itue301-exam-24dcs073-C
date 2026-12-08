# SwiftParcel Courier Booking & Tracking System — Initial Plan

**Course:** ITUE301: Advanced Web Development Frameworks  
**Set:** SET A  
**Tech Stack:** React (Vite) + Express.js + MongoDB (Mongoose) · `jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `events`

---

## 1. Repository & Folder Structure

```text
itue301-exam-[roll-number]-[batch]/
├── docs/
│   └── initial-plan.md
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── events/
│   │   └── parcelEvents.js
│   ├── listeners/
│   │   └── notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── notFound.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── seed/
│   │   └── seedHubs.js
│   ├── utils/
│   │   └── cache.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── NavBar.jsx
│   │   │   ├── ParcelCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── AgentPanel.jsx
│   │   │   ├── BookParcelPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyParcelsPage.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

---

## 2. Task-by-Task Implementation Plan

### Task 1: React Component Architecture, Routing and State
- **Setup:** Initialize Vite React app in `/frontend` with `react-router-dom`.
- **AuthContext (`src/context/AuthContext.jsx`):**
  - Holds `{ customer, token, role }` (persisted in `localStorage` or state) plus `login(data)` and `logout()`.
- **Routing (`src/App.jsx`):**
  - `/` → `LoginPage`
  - `/book` → `BookParcelPage` (wrapped in `ProtectedRoute`)
  - `/my-parcels` → `MyParcelsPage` (wrapped in `ProtectedRoute`)
  - `/agent` → `AgentPanel` (lazy-loaded with `React.lazy` + `Suspense`, role `agent` required)
- **Components (`src/components/`):**
  - `NavBar`: Uses `<Link>` (no full-page reload) for navigation and logout button.
  - `ProtectedRoute`: Redirects to `/` if no token is present.
  - `ParcelCard`: Presentational component accepting `trackingId`, `destinationCity`, `weightKg`, `serviceType`, `status`, `charge`, and `onCancel`.
    - Status rendered as a coloured pill badge via a colour-map object (`booked`: blue, `in-transit`: orange, `out-for-delivery`: purple, `delivered`: green, `cancelled`: grey).
    - `"EXPRESS"` tag shown only when `serviceType === 'express'`.
    - `"Cancel"` button shown only when `status === 'booked'`, calling `onCancel(trackingId)` on click.
- **BookParcelPage (`src/pages/BookParcelPage.jsx`):**
  - Controlled inputs (`useState`) for origin hub, destination city, weight (kg), and service type.
  - Derived live estimate during render: `const estimate = Math.round((50 + 20 * weight) * (serviceType === 'express' ? 1.5 : 1))`.

### Task 2: API Consumption, Lazy Loading and Measured Performance
- **Environment:** Use `VITE_API_URL` from `.env` for backend base URL.
- **MyParcelsPage (`src/pages/MyParcelsPage.jsx`):**
  - Fetch `GET /api/v1/parcels/my` in `useEffect` with `Authorization: Bearer <token>`.
  - Maintain `parcels`, `loading`, and `error` states (reset `loading` in `finally`).
  - Handle `401` by calling `logout()` and redirecting to `/`.
  - Show `"Unable to load your parcels. Please try again."` on error.
  - Client-side status filter dropdown (`All | booked | in-transit | out-for-delivery | delivered | cancelled`) deriving filtered list via `.filter()` at render time.
  - Wire `onCancel` to `PATCH /api/v1/parcels/:id/cancel` and update the parcel in state from the response.
- **BookParcelPage:** Wire form submission to `POST /api/v1/parcels` and display the returned `trackingId`.
- **AgentPanel (`src/pages/AgentPanel.jsx`):**
  - Lazy-loaded with `React.lazy` + `Suspense` (`fallback="Loading agent tools…"`).
  - Redirects to `/my-parcels` if `role !== 'agent'`.
- **Performance Evidence:**
  - Run `npm run build` before and after lazy loading; record main JS bundle size in `README.md`.
  - Capture screenshot of build output showing separate `AgentPanel` chunk and DevTools Network tab (Slow 3G) when `/agent` is opened.

### Task 3: Express REST API, Middleware Pipeline and JWT Authentication
- **Pipeline Order in `server.js`:**
  `requestLogger` → `express.json()` → `cors()` → `/api/v1` routers → `notFound` (404) → `errorHandler` (global).
- **Middleware (`/middleware`):**
  - `requestLogger.js`: Logs `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]` using `res.on('finish')`.
  - `authGuard.js`: Verifies Bearer JWT, attaches `req.user = { id, role }`, returns `401` if missing/invalid/expired.
  - `authorize.js`: `authorize(...roles)` returns `403` if `req.user.role` is not allowed.
  - `validateParcel.js`: Validates `destinationCity` (non-empty), `weightKg` (number), `serviceType` (allowed) and returns `400` before any DB call.
  - `notFound.js` & `errorHandler.js`: Return `{ success: false, message }` with no stack trace.
- **Endpoints (`/api/v1`):**
  1. `POST /api/v1/auth/register` (Public) — `bcrypt` hash, role forced to `'customer'`.
  2. `POST /api/v1/auth/login` (Public) — verify password, issue JWT (`{ id, role }`, `1h` expiry).
  3. `GET /api/v1/hubs` (Public) — list hubs (cached in Task 5).
  4. `PATCH /api/v1/hubs/:id` (Agent) — toggle `isOperational` (invalidates cache in Task 5).
  5. `POST /api/v1/parcels` (Customer) — book a parcel.
  6. `GET /api/v1/parcels/my` (Customer) — list logged-in customer's parcels.
  7. `PATCH /api/v1/parcels/:id/cancel` (Owner only) — cancel own parcel (`403` if not owner).
  8. `PATCH /api/v1/parcels/:id/status` (Agent) — advance parcel status.
- **README:** Document Richardson Maturity Model level and 2-line justification.

### Task 4: MongoDB + Mongoose Schema Design, Validation and Business Rules
- **Schemas (`/models`, all with `{ timestamps: true }`):**
  - `Customer`: `name` (required), `email` (required, unique, lowercase), `password` (required, `select: false`), `phone` (String), `role` (enum `customer | agent | admin`, default `'customer'`).
  - `Hub`: `name` (required), `city` (required), `pincode` (required, 6-digit regex `/^\d{6}$/`), `isOperational` (Boolean, default `true`).
  - `Parcel`: `trackingId` (required, unique), `customerId` (ref `Customer`, required), `originHubId` (ref `Hub`, required), `destinationCity` (required), `weightKg` (required, min `0.1`, max `30`), `serviceType` (enum `standard | express`, default `'standard'`), `charge` (min `0`), `status` (enum `booked | in-transit | out-for-delivery | delivered | cancelled`, default `'booked'`).
  - Compound index on `Parcel`: `{ customerId: 1, createdAt: -1 }`.
- **Seeding:** Seed at least 3 hubs (1 with `isOperational: false`) via `seed/seedHubs.js`.
- **Business Rules:**
  - `POST /api/v1/parcels`: Return `400` if origin hub doesn't exist or `isOperational === false`; compute `charge` server-side; generate unique `trackingId` (e.g., `SP` + timestamp + random digits); save and return `201`.
  - `PATCH /api/v1/parcels/:id/cancel`: Allowed only when `status === 'booked'` (else `400`).
  - `PATCH /api/v1/parcels/:id/status`: Forward-only flow `['booked', 'in-transit', 'out-for-delivery', 'delivered']`; backward/skipped move returns `400`.
  - `GET /api/v1/parcels/my`: Filter by `req.user.id`, sort newest first, `.populate('originHubId', 'name city')`.
- **Error Mapping:** Map Mongoose `ValidationError` → `400`, duplicate key (`11000`) → `409`, `CastError` → `400`.

### Task 5: Caching, Event-Driven Asynchronous Processing and Scaling Analysis
- **In-Memory Caching (`node-cache`):**
  - Cache `GET /api/v1/hubs` under key `'hubs:all'` with 60s TTL.
  - Set `X-Cache: MISS` (DB) or `X-Cache: HIT` (cache).
  - Invalidate `'hubs:all'` on `PATCH /api/v1/hubs/:id`.
  - Record 3 MISS and 3 HIT response times in `README.md` with averages and 1-sentence interpretation.
- **Event-Driven Background Work:**
  - `events/parcelEvents.js`: Custom class extending `EventEmitter`, export single shared instance.
  - Emit `parcel-booked` with `{ trackingId, destinationCity, email }` after saving in `POST /api/v1/parcels`.
  - `listeners/notificationListener.js`: Registered once in `server.js`; simulates 2s SMS delay (`setTimeout`), logs `[NOTIFY] start` and `[NOTIFY] done` with timestamps, catches/logs errors without crashing.
  - Ensure `201` response is sent immediately before `[NOTIFY] done`.
- **Scaling Analysis:** Answer in `README.md` (3–5 lines) on why `node-cache` and in-process `EventEmitter` fail across 3 load-balanced instances, and what to replace them with (e.g., Redis + message broker like RabbitMQ/Redis PubSub/SQS) for stateless service design.

---

## 3. Verification & Submission Checklist
- [ ] Public GitHub repo named `itue301-exam-[roll-number]-[batch]` with `/frontend`, `/backend`, `.env.example`, `README.md`.
- [ ] `README.md` includes run instructions, MongoDB setup, Richardson level, bundle-size table, cache timing table, and scaling analysis.
- [ ] `[RollNo]_SetA_Report.pdf` includes all 7 required screenshots:
  1. `MyParcelsPage` showing `ParcelCard`s with status badges and filter
  2. Postman `POST /api/v1/parcels` returning `201`
  3. Postman showing `400` or `409` error response from Task 4
  4. Build output with separate `AgentPanel` chunk + DevTools Network tab (Slow 3G)
  5. Postman headers showing `X-Cache: MISS` then `HIT`
  6. Console log showing `POST /api/v1/parcels` logged before `[NOTIFY] done`
  7. MongoDB Compass/Atlas showing a saved `Parcel` document
