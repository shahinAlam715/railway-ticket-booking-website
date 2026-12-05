# 02 — System Architecture

## 1. High-level view

```
┌────────────────────────────────────────────────────────────────────────┐
│                             CLIENTS                                     │
│   Passenger Web (Next.js App Router)   Admin/Operator Console (same app│
│   TanStack Query · shadcn/ui · Tailwind   role-gated routes)           │
└───────────────┬────────────────────────────────────┬───────────────────┘
                │  HTTPS (same-origin via proxy)     │
                ▼                                    │
┌───────────────────────────────┐                    │
│  apps/web — Next.js 15+       │                    │
│  • App Router, RSC            │                    │
│  • BFF route handlers proxy   │                    │
│    /api/v1/* → Express        │                    │
│  • Session bootstrap via      │                    │
│    Better Auth client         │                    │
└───────────────┬───────────────┘                    │
                │ internal HTTP (or direct in dev)   │
                ▼                                    │
┌───────────────────────────────────────────┐        │
│  apps/api — Express + TypeScript         │        │
│  ┌─────────────────────────────────────┐  │        │
│  │ HTTP layer: router, middleware      │  │        │
│  │  · auth (Better Auth session)       │  │        │
│  │  · RBAC (role + ownership guards)   │  │        │
│  │  · Zod validation (contracts)       │  │        │
│  │  · rate limiting, request logging   │  │        │
│  ├─────────────────────────────────────┤  │        │
│  │ Service layer (business rules)      │  │        │
│  │  · SearchService  BookingService    │  │        │
│  │  · PaymentService RefundService     │  │        │
│  │  · TripGenerator   Reconciler       │  │        │
│  ├─────────────────────────────────────┤  │        │
│  │ Repository layer (MongoDB, txns)    │  │        │
│  └─────────────────────────────────────┘  │        │
└──────┬──────────────────────────┬─────────┘        │
       │ MongoDB (replica set)    │ Stripe REST +     │
       ▼                          ▼ Webhooks          │
┌──────────────┐        ┌──────────────────┐          │
│  MongoDB     │        │  Stripe          │──────────┘
│  replica set │        │  PaymentIntents, │  (webhook → /api/v1/payments/webhook)
│  (Atlas/     │        │  Refunds         │
│   local RS)  │        └──────────────────┘
└──────────────┘
```

## 2. Why this shape

| Decision | Rationale |
|----------|-----------|
| **Two apps + shared `packages/contracts`** | Satisfies "separate frontend/backend" while making the API type-safe: one Zod schema → Express validation middleware + `z.infer` types for TanStack Query hooks. No drift between client and server. |
| **Next.js BFF proxy for `/api/v1/*`** | Same-origin cookies avoid the cross-site cookie problem (Better Auth sessions need `SameSite=None; Secure` cross-site, which invites CSRF complexity). Proxy keeps the browser same-origin in production; direct CORS is retained for dev and non-browser clients. |
| **Layered Express backend** | Routes (transport) → Services (business rules, transactions) → Repositories (data access). Controllers stay thin; business invariants live in one place; services are unit-testable without HTTP. |
| **Better Auth mounted in Express** | `toNodeHandler` from `better-auth/node` handles `/api/auth/*`; app middleware reads the session for RBAC. Better Auth manages users/sessions/accounts; we never hand-roll password/session logic. |
| **Background workers inside the API process (v1)** | Trip generator, booking expiry, and reconciliation run as interval-based job modules guarded by a distributed lock (MongoDB lease collection) so multiple API replicas don't double-run. Extract to a dedicated worker service (BullMQ/Redis) only if scale demands it — architecture leaves that seam open. |
| **Stripe as payment authority** | Client confirms PaymentIntent; **only the signed webhook** flips payment state. Server computes the amount at PaymentIntent creation. |

## 3. Component responsibilities

### 3.1 Frontend (`apps/web`)
- **Public**: home/search, results, seat map, auth pages.
- **Passenger**: booking checkout, payment (Stripe Elements), booking history, e-ticket view/print, cancellation.
- **Admin console** (`/admin/*`, Admin role): master data CRUD, user/role management, bookings oversight, settings, audit logs, dashboard metrics.
- **Operator console** (`/operator/*`, Operator role): own trains/schedules, trip booking lists, revenue reports.
- Data fetching **exclusively** through TanStack Query hooks wrapping a typed API client (`apiFetch` with credentials, error normalization, request IDs).
- Mutations never trust returned prices/status; UI is a projection of server state.

### 3.2 Backend (`apps/api`)
- **config**: env parsing with Zod at boot (fail fast on missing secrets).
- **middleware chain**: request ID → pino logging → rate limit → body parse → session/auth → RBAC guard → Zod validation → route handler → centralized error handler.
- **services**: the only layer allowed to run transactions and enforce invariants.
- **workers**: `TripGenerator`, `BookingExpiry`, `Reconciler` (see §5).
- **error handling**: typed `AppError` hierarchy (`ValidationError`, `NotFoundError`, `ForbiddenError`, `ConflictError`, `PaymentError`, `InsufficientSeatsError`) mapped centrally to HTTP statuses.

### 3.3 Data ownership
| Data | Owner |
|------|-------|
| Users, sessions, accounts, verification | Better Auth |
| Stations, routes, trains, schedules, trips, seats | App (master-data services) |
| Bookings, payments, tickets, refunds | App (Booking/Payment services) — Stripe is authority for *payment outcome*, our DB for *booking state* |
| Audit logs, settings | App |

## 4. Cross-cutting concerns

- **Validation**: Zod schemas in `packages/contracts`; request body/params/query parsed before the handler. Invalid → `422` with field-level details.
- **Error envelope**: uniform `{ error: { code, message, details?, requestId } }` (see API spec).
- **Logging**: pino JSON logs; `requestId` propagated; redact `authorization`, `cookie`, payment payloads.
- **CORS**: explicit allowlist from `CORS_ORIGINS` env; `credentials: true`; reject unknown origins. In production the BFF proxy makes CORS mostly moot.
- **Rate limiting**: stricter buckets on `/auth/*`, `/bookings` (e.g., 10 req/15s/IP + per-user), moderate on search.
- **Health**: `GET /healthz` (liveness), `GET /readyz` (Mongo ping + Stripe config check).
- **Graceful shutdown**: stop accepting connections, finish in-flight requests, close Mongo/Stripe clients.

## 5. Background jobs

| Job | Cadence | Purpose |
|-----|---------|---------|
| `TripGenerator` | hourly + lazy backfill on search | Materialize `trips` from `schedules` for the booking window |
| `BookingExpiry` | every 30 s | Find `PENDING` bookings past `expiresAt`, release seats, restore counters, mark `EXPIRED` — all in one transaction |
| `Reconciler` | every 5 min | (a) verify trip counters == active allocations; (b) detect bookings stuck in `AWAITING_PAYMENT` whose Stripe PI succeeded/failed without webhook; (c) repair or alert |
| `AuditRetention` / TTL | daily | TTL indexes prune `payment_events` and expired sessions |

All jobs acquire a **lease** (single-doc lock with `expiresAt`) so only one replica runs a job at a time.

## 6. Deployment topology (production)

```
                    ┌─────────────────────────────┐
                    │  CDN / Edge (static assets)  │
                    └──────────────┬──────────────┘
                                   ▼
                    ┌─────────────────────────────┐
                    │  Reverse proxy (nginx/Caddy) │
                    │  /        → Next.js (SSR)    │
                    │  /api/v1  → Express (round-  │
                    │             robin, N replicas)│
                    │  /api/auth→ Express          │
                    └──────┬──────────────┬────────┘
                           ▼              ▼
                     Next.js x2      Express x2+ (stateless)
                                          │
                    ┌─────────────────────┼──────────────┐
                    ▼                     ▼              ▼
              MongoDB Atlas         Stripe            (workers run
              replica set,          (managed)          in Express x1
              PITR backup,                             via job lease)
              connection pool
```

- Secrets in env/secret manager — never in the repo.
- Stripe webhook → `https://api.<domain>/api/v1/payments/webhook` with IP allowlist note (Stripe publishes IP ranges; signature verification is the primary control).

## 7. Local development topology

- Local single-node **replica set** Mongo (transactions require it) + optional `stripe listen --forward-to localhost:4000/api/v1/payments/webhook`.
- `npm run dev` runs web (3000) + api (4000) concurrently; web proxies `/api` → 4000.
- Seed script: stations, routes, trains, schedules, admin + operator users.

## 8. Request flow examples

**Search** → `GET /trips/search` → validates query (Zod) → joins trips × schedules × routes (indexed by origin/dest/date) → computes availability from trip counters → returns results (no booking logic).

**Book** → `POST /bookings` (idempotency-key header) → transaction: validate price server-side → conditional seat allocation inserts (unique index) → decrement class counter → insert booking `PENDING` with 15-min `expiresAt` → commit → client receives booking + Stripe client secret (created in next step).

**Pay** → `POST /bookings/:id/payment-intent` → server computes amount from booking's frozen price → creates/returns Stripe PI → client confirms with Stripe Elements → Stripe sends webhook → `PaymentService.handleWebhook` verifies signature → idempotent by event ID → transaction: allocate final seats state, `booking.status = CONFIRMED`, create ticket → UI learns via polling `GET /bookings/:id` (TanStack Query refetch) or optional SSE later.

## 9. Scalability notes

- Read-heavy search: trips carry precomputed availability counters → search never scans allocations; add covering indexes and (optionally) Redis cache for popular routes later.
- Write contention is localized to the trip document + seat docs; per-trip counter updates are single-document atomic operations inside the transaction — no global lock.
- Horizontal API scaling is safe (stateless); jobs are lease-guarded.
- If a single trip becomes a hotspot (very unlikely at target scale), the design's escape hatch is sharding seat allocations by `tripId` and moving counters to an aggregation pipeline — not needed v1.

## 10. Explicitly rejected alternatives

| Alternative | Why rejected |
|-------------|--------------|
| Next.js API routes as the whole backend | Business logic, Stripe webhooks, and jobs deserve a dedicated service; user explicitly required Express |
| Checking availability in app code without transactions/unique indexes | TOCTOU race → duplicate seats; constraints must live in the DB |
| Trusting client `amount` or `status` | Direct payment-forgery vector |
| Redis-based locks as the only correctness mechanism | Locks are advisory; unique indexes + transactions are the guarantee, locks only for job scheduling |
| Event sourcing / CQRS | Overkill for v1 scope; state machines + audit log suffice |
