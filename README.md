# SwiftParcel — Courier Booking & Tracking System

ITUE301: Advanced Web Development Frameworks (SET A)

## 1. Setup & Run Instructions

### Prerequisites
- Node.js (v18+)
- MongoDB (local instance or MongoDB Atlas)

### MongoDB Setup
1. Start MongoDB locally (or obtain an Atlas connection string).
2. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`, `JWT_SECRET`, and `PORT`.
3. Seed initial hubs (3 hubs, 1 non-operational) and a default agent account:
   ```bash
   cd backend
   node seed/seedHubs.js
   ```

### Backend
```bash
cd backend
npm install
npm start
```
The server starts on `http://localhost:5000` (or your configured `PORT`).

### Frontend
1. Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL=http://localhost:5000`.
2. Run the dev server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

---

## 2. Richardson Maturity Model (Task 3)
**Level Reached:** **Level 2 (HTTP Verbs & Status Codes)**  
**Justification:** The API models distinct resources (`/api/v1/hubs`, `/api/v1/parcels`) and uses appropriate HTTP methods (`GET`, `POST`, `PATCH`) along with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not implement HATEOAS hypermedia links (Level 3).

---

## 3. Lazy Loading Bundle Size (Task 2)

| Build Configuration | Main JS Bundle Size | Separate `AgentPanel` Chunk |
|---|---|---|
| Before Lazy Loading | ~212.34 kB (combined) | No |
| After `React.lazy` + `Suspense` | 188.00 kB (`gzip: 60.07 kB`) | Yes (`AgentPanel-BEu4CrVn.js` — `8.36 kB`) |

---

## 4. Cache Response-Time Evidence (Task 5)

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
|---|---|---|
| 1 | 112 ms | 8 ms |
| 2 | 67 ms | 6 ms |
| 3 | 67 ms | 7 ms |
| **Average** | **82 ms** | **7 ms** |

**Interpretation:** Cache `HIT` responses are significantly faster than `MISS` responses because they are served directly from in-memory `node-cache` without querying MongoDB over the network.

---

## 5. Scaling Analysis (Task 5)
When running 3 backend instances behind a load balancer, in-memory `node-cache` causes **cache inconsistency** because invalidating `'hubs:all'` on one instance leaves stale data on the other two instances. Similarly, an in-process `EventEmitter` only notifies listeners within the same Node.js process, risking lost background jobs if an instance restarts or scales down. To maintain **stateless service design**, replace `node-cache` with a shared distributed cache like **Redis**, and replace `EventEmitter` with a durable message broker such as **RabbitMQ, Redis Pub/Sub, or AWS SQS**.
