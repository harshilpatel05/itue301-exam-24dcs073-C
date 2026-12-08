# SwiftParcel — Structured Implementation Tasks

## Phase 1: Project Setup & Configuration
- [ ] **1.1** Initialize `/backend` (`npm init -y`) and install dependencies (`express`, `mongoose`, `dotenv`, `cors`, `bcryptjs`, `jsonwebtoken`, `node-cache`).
- [ ] **1.2** Initialize `/frontend` with Vite (`npm create vite@latest frontend -- --template react`) and install `react-router-dom`.
- [ ] **1.3** Create `backend/.env.example`, `frontend/.env.example`, and root `.gitignore` (ignoring `node_modules`, `.env`, `dist`).

## Phase 2: Backend — Database & Models (Task 4)
- [ ] **2.1** Create `backend/config/db.js` to connect to MongoDB via `MONGO_URI`.
- [ ] **2.2** Create `backend/models/Customer.js` (`name`, `email` unique lowercase, `password` `select: false`, `phone`, `role` enum, `timestamps: true`).
- [ ] **2.3** Create `backend/models/Hub.js` (`name`, `city`, `pincode` 6-digit regex, `isOperational` default `true`, `timestamps: true`).
- [ ] **2.4** Create `backend/models/Parcel.js` (`trackingId` unique, `customerId`, `originHubId`, `destinationCity`, `weightKg` 0.1–30, `serviceType`, `charge`, `status`, compound index `{ customerId: 1, createdAt: -1 }`, `timestamps: true`).
- [ ] **2.5** Create `backend/seed/seedHubs.js` to seed at least 3 hubs (1 with `isOperational: false`) and an agent user if needed.

## Phase 3: Backend — Middleware & Events (Tasks 3 & 5)
- [ ] **3.1** Create `backend/middleware/requestLogger.js` (`[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]` via `res.on('finish')`).
- [ ] **3.2** Create `backend/middleware/authGuard.js` (verify Bearer JWT, attach `req.user = { id, role }`, return `401` on failure).
- [ ] **3.3** Create `backend/middleware/authorize.js` (`authorize(...roles)` returning `403` if unauthorized).
- [ ] **3.4** Create `backend/middleware/validateParcel.js` (validate `destinationCity`, `weightKg`, `serviceType` before DB call).
- [ ] **3.5** Create `backend/middleware/notFound.js` and `backend/middleware/errorHandler.js` (map `ValidationError` → `400`, `11000` → `409`, `CastError` → `400`, no stack trace).
- [ ] **3.6** Create `backend/utils/cache.js` (`node-cache` instance with 60s TTL).
- [ ] **3.7** Create `backend/events/parcelEvents.js` (custom `EventEmitter` singleton) and `backend/listeners/notificationListener.js` (2s simulated SMS delay, `[NOTIFY] start` / `[NOTIFY] done`, error-safe).

## Phase 4: Backend — Routes & Server (Tasks 3, 4 & 5)
- [ ] **4.1** Create `backend/routes/authRoutes.js`:
  - `POST /api/v1/auth/register` (force `role: 'customer'`, hash password)
  - `POST /api/v1/auth/login` (verify password, issue 1h JWT)
- [ ] **4.2** Create `backend/routes/hubRoutes.js`:
  - `GET /api/v1/hubs` (`node-cache` `'hubs:all'`, `X-Cache: MISS/HIT`)
  - `PATCH /api/v1/hubs/:id` (Agent only, toggle `isOperational`, invalidate `'hubs:all'`)
- [ ] **4.3** Create `backend/routes/parcelRoutes.js`:
  - `POST /api/v1/parcels` (Customer, `validateParcel`, check operational hub, server-side charge, unique `trackingId`, emit `parcel-booked`, return `201`)
  - `GET /api/v1/parcels/my` (Customer, filter `req.user.id`, sort newest, `.populate('originHubId', 'name city')`)
  - `PATCH /api/v1/parcels/:id/cancel` (Owner only `403`, only if `booked` else `400`)
  - `PATCH /api/v1/parcels/:id/status` (Agent only, forward-only `FLOW` check)
- [ ] **4.4** Wire `backend/server.js` in exact middleware order and register `notificationListener` at startup.

## Phase 5: Frontend — Architecture, Routing & Pages (Tasks 1 & 2)
- [ ] **5.1** Create `frontend/src/context/AuthContext.jsx` (`customer`, `token`, `role`, `login()`, `logout()`).
- [ ] **5.2** Create `frontend/src/components/NavBar.jsx` (using `<Link>`), `ProtectedRoute.jsx`, and `ParcelCard.jsx` (presentational, status pill colour-map, `EXPRESS` tag, `Cancel` button when `booked`).
- [ ] **5.3** Create `frontend/src/pages/LoginPage.jsx` (login/register form wired to `/api/v1/auth/*`).
- [ ] **5.4** Create `frontend/src/pages/BookParcelPage.jsx` (controlled inputs, live derived `Estimated charge: ₹___`, wired to `POST /api/v1/parcels`, displays `trackingId`).
- [ ] **5.5** Create `frontend/src/pages/MyParcelsPage.jsx` (`GET /api/v1/parcels/my`, `loading`/`error`/`401` handling, client-side status filter, `onCancel` wired to `PATCH /api/v1/parcels/:id/cancel`).
- [ ] **5.6** Create `frontend/src/pages/AgentPanel.jsx` (role `agent` check redirecting to `/my-parcels`, heading + status update placeholder).
- [ ] **5.7** Configure `frontend/src/App.jsx` with `React.lazy` + `Suspense` for `AgentPanel` (`fallback="Loading agent tools…"`).

## Phase 6: Verification, Measurements & Documentation
- [ ] **6.1** Run `npm run build` before and after lazy loading; record bundle sizes in `README.md`.
- [ ] **6.2** Test all 8 endpoints in Postman; record 3 `MISS` and 3 `HIT` times for `GET /api/v1/hubs` in `README.md`.
- [ ] **6.3** Complete `README.md` (run steps, MongoDB setup, Richardson Maturity Model level + 2-line justification, bundle-size table, cache timing table, 3-instance scaling analysis).
- [ ] **6.4** Capture all 7 required screenshots and compile `[RollNo]_SetA_Report.pdf`.
- [ ] **6.5** Push to public GitHub repo `itue301-exam-[roll-number]-[batch]` and submit repo link + commit SHA + PDF.
