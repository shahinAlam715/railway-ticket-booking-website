# 04 — API Specification (REST, `/api/v1`)

All contracts live in `packages/contracts` as **Zod schemas**; Express validates with them, the Next.js client infers types from them (`z.infer`). This document is the human-readable map.

## 1. Conventions

### 1.1 Transport
- Base path: `https://<api-host>/api/v1`; Better Auth handler at `/api/auth/*`.
- `Content-Type: application/json` (except webhook, which is Stripe's raw payload).
- Cookies: `credentials: 'include'` (session cookie via Better Auth).
- Mutating POST/PUT/PATCH accept an optional **`Idempotency-Key`** header (required for `POST /bookings`).

### 1.2 Success envelope
- `200`/`204` for reads/updates, `201` for creates.
- Resources returned directly or wrapped: `{ data: ... }` for single, `{ data: [...], meta: { page, limit, total } }` for lists.

### 1.3 Error envelope (uniform)

```jsonc
{
  "error": {
    "code": "INSUFFICIENT_SEATS",      // stable machine code (enum)
    "message": "Selected seats are no longer available.",
    "details": [ { "path": "passengers.0.age", "message": "Must be 5–120" } ],  // optional, validation errors
    "requestId": "req_0f8c..."         // matches log line
  }
}
```

### 1.4 Status code map

| Code | When |
|------|------|
| 200 / 201 / 204 | OK / created / no content |
| 400 | Malformed request (unparseable JSON, bad ID format) |
| 401 | No/invalid session (`UNAUTHENTICATED`) |
| 403 | Authenticated but wrong role or not resource owner (`FORBIDDEN`, `NOT_OWNER`) |
| 404 | Resource not found (`NOT_FOUND`) |
| 409 | Business conflict: seat taken, duplicate idempotency key with different payload, invalid state transition (`SEAT_TAKEN`, `STATE_CONFLICT`) |
| 422 | Zod validation failure (`VALIDATION_ERROR`, field details) |
| 429 | Rate limited (`RATE_LIMITED`, `Retry-After`) |
| 500 | Unexpected (`INTERNAL`) — logged with stack, never exposed |
| 503 | Dependency unavailable (Mongo down) |

### 1.5 Roles
`passenger` (default) · `operator` · `admin`. Guards: `requireAuth`, `requireRole("admin")`, `requireOwnership(resource)`.

---

## 2. Auth (Better Auth — mounted, not re-specified)

Handled by `toNodeHandler` at `/api/auth/*`:

- `POST /api/auth/sign-up` (role forced to `passenger`; admin-created operators via admin endpoint)
- `POST /api/auth/sign-in`, `POST /api/auth/sign-out`
- `GET /api/auth/get-session` — used by web to bootstrap user/role
- `POST /api/auth/forget-password`, `POST /api/auth/reset-password`
- Admin plugin endpoints (`/api/auth/admin/*`) are **blocked at the middleware level for non-admins**.

App-level: `GET /api/v1/me` → `{ id, name, email, role, isActive }`.

---

## 3. Public catalog & search

| # | Method & Path | Query/Body | Returns | Notes |
|---|---------------|-----------|---------|-------|
| 3.1 | `GET /stations` | `search?, page?, limit?` | stations | prefix match on code/name |
| 3.2 | `GET /stations/:idOrCode` | — | station | |
| 3.3 | `GET /routes` | `activeOnly?=true` | routes with populated stops | |
| 3.4 | `GET /trips/search` | `from, to, date, classCode?, passengers?=1` | results[] | `from`/`to` = station codes; date within booking window; each result: `{ tripId, train {number,name}, classCode, departureAt, arrivalAt, durationMin, fare {total, currency}, seatsAvailable, status }` — **fare computed server-side** |
| 3.5 | `GET /trips/:tripId/seat-map` | — | `{ trip, classCode, seats: [{ no, row, col, status: "available"\|"held"\|"booked"\|"blocked", berthType? }] }` | statuses derived from allocations + trip date (past trips read-only) |
| 3.6 | `GET /tickets/:ticketNumber/verify` | — | `{ valid, status, maskedPassengers, trainNumber, tripDate, seats }` | public, rate-limited, masked PII |

Validation: all query params Zod-parsed. `422` on bad date/code format.

---

## 4. Passenger — bookings (auth required, role any)

### 4.1 `POST /bookings` — create booking (seat hold)
Headers: `Idempotency-Key: <uuid>` (**required**)

```jsonc
// request
{
  "tripId": "…",
  "classCode": "2A",
  "seatNos": ["2A-14", "2A-15"],
  "journey": { "from": "NDLS", "to": "BCT" },
  "passengers": [ { "name": "…", "age": 34, "gender": "male" } ]  // 1:1 with seatNos
}
```
- **201** `{ data: { bookingNumber, status: "PENDING", expiresAt, price: {…}, seats } }` — `price` computed server-side.
- **409** `SEAT_TAKEN` (seat lost race) — client refetches seat map.
- **409** `IDEMPOTENCY_CONFLICT` — same key, different payload.
- **409** `INSUFFICIENT_SEATS`.
- **422** validation (seat count ≠ passenger count, > `maxSeatsPerBooking`, etc.).
- Idempotent replay with same key returns the **original** booking (200).

### 4.2 `GET /bookings` — own history
Query: `status?, page?, limit?, sort?` → paginated list (newest first). **Never returns other users' bookings** (IDOR guard at repository level).

### 4.3 `GET /bookings/:bookingNumber` — detail
Returns booking + payment summary + ticket (if issued) + `canCancel` + `cancellationQuote { refundPercent, refundAmount }` (server-evaluated policy).

### 4.4 `POST /bookings/:bookingNumber/payment-intent`
- Server: verify booking belongs to user, status `PENDING`, not expired; create (or return existing) Stripe PaymentIntent with **server-computed `amount`** and metadata `{ bookingNumber, userId }`; persist `stripePaymentIntentId`.
- **200** `{ data: { clientSecret, paymentIntentId, amount, currency } }`
- **409** if booking not payable; **410-style 409** if expired (client must rebook).

### 4.5 `POST /bookings/:bookingNumber/cancel`
- Body: `{ reason? }`. Server re-evaluates policy at cancel time, transitions state, releases seats **in a transaction**, then issues Stripe refund (amount per policy) *after commit*.
- **200** `{ data: { status: "CANCELLED", refund: { amount, percent, status } } }`
- **409** if already cancelled / departed trip / not confirmed.

### 4.6 `GET /bookings/:bookingNumber/ticket`
- **200** HTML (printable) or `?format=pdf` → `application/pdf`. Ownership enforced.

---

## 5. Payments (webhook — public but cryptographically verified)

### 5.1 `POST /payments/webhook`
- Raw body (must be registered with `express.raw()` **before** json middleware on this route).
- Verifies `Stripe-Signature` with `STRIPE_WEBHOOK_SECRET`; **400** on bad signature.
- Idempotent via `payment_events` unique `stripeEventId` → 200 even on duplicates (Stripe retries on non-2xx).
- Handles: `payment_intent.succeeded` → confirm booking + issue ticket; `payment_intent.payment_failed` → mark `PAYMENT_FAILED` (hold retained until `expiresAt`, seats re-releasable); `charge.refunded` → sync refund record; `payment_intent.canceled` → release if still pending.
- Returns 200 quickly after durable insert; heavy work done inline but transactionally (v1 keeps it simple; async queue is a documented v2 seam).

---

## 6. Admin (`requireRole("admin")`)

| # | Endpoint | Purpose |
|---|----------|---------|
| 6.1 | `GET/POST /admin/stations`, `PATCH/DELETE /admin/stations/:id` | Master data |
| 6.2 | `GET/POST /admin/routes`, `PATCH/DELETE /admin/routes/:id` | Ordered stops validated (≥2, no dup stations) |
| 6.3 | `GET/POST /admin/trains`, `PATCH /admin/trains/:id` | Includes class/layout config, assign `operatorId` |
| 6.4 | `GET/POST /admin/schedules`, `PATCH/DELETE /admin/schedules/:id` | Pausing a schedule stops future trip generation |
| 6.5 | `POST /admin/trips/:id/cancel` | Cancels a trip → cancels all CONFIRMED bookings + full refunds (transaction + post-commit Stripe batch) |
| 6.6 | `GET /admin/users?role=&search=` | List users |
| 6.7 | `PATCH /admin/users/:id/role` | Promote/demote; **cannot demote the last admin** |
| 6.8 | `PATCH /admin/users/:id/status` | Soft-disable (blocks sign-in) |
| 6.9 | `GET /admin/bookings?status=&date=&train=` | Cross-user oversight |
| 6.10 | `POST /admin/bookings/:bookingNumber/refund` | Manual full/partial refund (audit-logged) |
| 6.11 | `GET/PUT /admin/settings` | Hold minutes, booking window, refund tiers, currency |
| 6.12 | `GET /admin/audit-logs?actor=&action=&page=` | Audit trail |
| 6.13 | `GET /admin/dashboard` | Metrics: bookings today, revenue (paid − refunded), cancellation rate, top routes, pending expiries |
| 6.14 | `POST /admin/operators` | Create operator accounts (admin-only user creation) |

All mutations write `audit_logs`.

---

## 7. Operator (`requireRole("operator" | "admin")`, scoped to `operatorId === session.userId` unless admin)

| # | Endpoint | Purpose |
|---|----------|---------|
| 7.1 | `GET /operator/trains` | Own trains only (`{ operatorId: userId }` filter **in the query builder**, not after fetch) |
| 7.2 | `POST /operator/trains`, `PATCH /operator/trains/:id` | Create/edit own trains (cannot reassign `operatorId`) |
| 7.3 | `GET/POST /operator/schedules`, `PATCH/DELETE /operator/schedules/:id` | Only for own trains (ownership verified by joining `trainId → trains.operatorId`) |
| 7.4 | `GET /operator/trips?from=&to=&status=` | Own trips with load factor |
| 7.5 | `GET /operator/trips/:tripId/bookings` | Manifest for a trip (CONFIRMED bookings, seats, passengers) |
| 7.6 | `GET /operator/reports?range=` | Revenue, occupancy %, cancellation rate for own trains |
| 7.7 | `GET /operator/dashboard` | Summary metrics |

**Forbidden (403)**: any attempt to touch resources where `operatorId ≠ userId`.

---

## 8. System

| Endpoint | Purpose |
|----------|---------|
| `GET /healthz` | liveness (no deps) |
| `GET /readyz` | Mongo ping + settings readable + Stripe key present |
| `GET /api/v1/me` | session profile |

---

## 9. Validation & contract rules

1. Every request schema is a Zod object exported from `packages/contracts`; **no inline ad-hoc validation** in routes.
2. Response schemas are also exported (zod-to-type only in v1; response parsing optional but available for critical paths like booking creation).
3. Shared enums: `BookingStatus`, `PaymentStatus`, `Role`, `Gender`, `TripStatus`.
4. Dates: query dates as `YYYY-MM-DD` (regex-validated); ISO 8601 for timestamps in bodies.
5. Pagination defaults: `limit=20`, `max=100`.
6. ObjectIds validated with `z.string().regex(/^[0-9a-fA-F]{24}$/)` → 400/422 early.

## 10. Rate limits (defaults, env-tunable)

| Bucket | Limit |
|--------|-------|
| `/api/auth/*` sign-in | 10 / 15 min / IP |
| `POST /bookings`, `POST /bookings/*/payment-intent` | 30 / min / user |
| `GET /trips/search` | 120 / min / user |
| `/tickets/*/verify` | 30 / min / IP |
| general API | 300 / min / IP |

Headers: `RateLimit-Limit`, `RateLimit-Remaining`, `Retry-After` on 429.
