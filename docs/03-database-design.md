# 03 — Database Design (MongoDB)

> **Prerequisite**: MongoDB **replica set** — standalone `mongod` does not support multi-document transactions. Local dev uses a single-node replica set.

## 1. Design principles

1. **DB-enforced invariants**: unique indexes and conditional updates make double-booking impossible even if application code has a bug.
2. **Separation of *pattern* vs *instance***: `schedules` describe recurring service; `trips` are concrete dated instances that own inventory.
3. **Frozen snapshots**: bookings store the price and seat/passenger data as of purchase — later fare edits never mutate historical tickets.
4. **References by `_id`**, populated explicitly by services (no unbounded `$lookup` chains on hot paths).
5. **Money**: integer minor units (`amount` in cents) + `currency` — never floats.
6. **Times**: `Date` objects in UTC; trip `date` is a `YYYY-MM-DD` string (calendar date at origin) to avoid timezone drift in queries.

## 2. Entity-relationship overview

```
user (Better Auth) ──< booking >── trip ──> schedule ──> route ──< route.stops >── station
       │                │            │
       │                │            └──< seat_allocation (per seat, active states unique)
       │                ├──< ticket (1 per confirmed booking, unique ticketNumber)
       │                └──< payment ──< refund
       │                       └──< payment_event (idempotency, TTL)
       ├── (operator) ──< train
       └── audit_log.actor

train ──< schedule        train.classes[] = seat layout + fare multiplier
route ──< stop {stationId, seq, offsetMin}
trip  = materialized(schedule, date): { trainId, routeId, date, counters per class, status }
```

## 3. Collections

### 3.1 Auth collections (managed by Better Auth — do not hand-modify)

`user`, `session`, `account`, `verification` — created by the Better Auth MongoDB adapter.

Relevant fields we rely on:
- `user.role`: `"admin" | "operator" | "passenger"` (Better Auth `adminPlugin`; default `passenger` on sign-up)
- `user.isActive`: boolean (soft-disable instead of deleting users)

### 3.2 `stations`

```js
{
  _id: ObjectId,
  code: "NDLS",            // unique, uppercase 2–8 alnum
  name: "New Delhi Junction",
  city: "New Delhi",
  timezone: "Asia/Kolkata",
  address: String?,
  isActive: true,
  createdAt, updatedAt
}
```
Indexes: **unique `code`**; text index on `name`/`city` (or prefix regex on `code`/`name` for search); `{ isActive: 1, name: 1 }`.

### 3.3 `routes`

```js
{
  _id,
  name: "NDLS → BCT Express Corridor",
  code: "R-NDLS-BCT",        // unique
  stops: [                   // ordered, ≥ 2
    { stationId, sequence: 1, offsetMinutes: 0 },      // origin
    { stationId, sequence: 2, offsetMinutes: 120 },
    ...
  ],
  distanceKm: Number?,
  isActive, createdAt, updatedAt
}
```
Indexes: unique `code`; `{ "stops.stationId": 1 }` (search: routes containing both origin and destination).

**Derived (application-level, not stored)**: origin = `stops[0]`, destination = last stop; segment fare = function of stop indices.

### 3.4 `trains`

```js
{
  _id,
  number: "12951",            // unique
  name: "Mumbai Rajdhani",
  operatorId: ObjectId,       // → user._id (owner; scope for Operator role)
  classes: [
    {
      code: "2A",             // unique within train
      name: "AC 2 Tier",
      fareMultiplier: 2.0,    // applied to route base fare
      layout: {               // generates seat map + seat IDs
        rows: 40, columns: 6,
        aisleAfterColumn: 3,
        numbering: "horizontal" | "coach-prefixed",
        berthTypes?: ["LB","MB","UB","SLD"],  // optional pattern
        blockedSeats: ["A1-00"]               // staff/accessible seats
      }
    },
    ...
  ],
  status: "active" | "maintenance" | "retired",
  createdAt, updatedAt
}
```
Indexes: **unique `number`**; `{ operatorId: 1 }`; `{ status: 1 }`.

Seat ID format: `${classCode}-${coachNo?}${seatNo}` e.g. `2A-14` (v1: one coach per class per trip — documented simplification; layout supports coach prefix later).

### 3.5 `schedules` (recurring pattern)

```js
{
  _id,
  trainId, routeId,
  daysOfWeek: [1,3,5],           // 0=Sun … 6=Sat (Mongo getDay)
  validFrom: Date, validTo: Date?,   // inclusive service window
  times: {                       // minutes from midnight at origin (UTC-adjusted on trip build)
    departureMinute: 1320,       // 22:00
    stopOffsets: [0, 120, 480]   // relative to departure, aligned to route.stops
  },
  baseFarePerStop: { "1": 10000, ... }? // optional per-segment base fare in minor units;
                                        // else fallback: route-level fare table
  status: "active" | "paused",
  createdAt, updatedAt
}
```
Indexes: `{ trainId: 1, status: 1 }`; `{ routeId: 1, status: 1 }`; `{ "stops...": }` n/a.

> **Fare rule (v1, M2)**: `segmentFare = route.baseFare[segmentStops] × class.fareMultiplier`, rounded to minor units. The full computation lives in one domain function `computeFare(route, fromStop, toStop, class)` used by both search (display) and booking (charge) — display and charge can never diverge because it's the same code.

### 3.6 `trips` (dated instances — inventory owner)

```js
{
  _id,
  scheduleId, trainId, routeId,
  date: "2026-12-15",           // calendar date at origin (string → indexed)
  status: "scheduled" | "boarding" | "departed" | "completed" | "cancelled",
  departureAt: Date,            // absolute UTC datetime
  arrivalAt: Date,
  inventory: {
    "1A": { total: 24, held: 0, booked: 0 },   // held+booked = allocated
    "2A": { total: 48, held: 3, booked: 41 },
    ...
  },
  cancelledReason: String?,
  createdAt, updatedAt
}
```
Indexes:
- **unique `{ scheduleId: 1, date: 1 }`** — idempotent trip generation (race-safe via upsert + this index)
- `{ trainId: 1, date: 1 }`
- `{ departureAt: 1 }` (expiry/cancellation jobs)
- compound for search: `{ status: 1, date: 1, routeId: 1, departureAt: 1 }`

**Counters** (`held`, `booked`) are maintained **only inside transactions** as a performance denormalization; the `Reconciler` job recomputes them from `seat_allocations` and alerts/repairs drift. Availability shown to users = `total - held - booked`.

**Trip generation**: `TripGenerator` creates trips for `today … today + BOOKING_WINDOW` for every active schedule; lazy backfill on search covers missed windows. The unique index makes double-generation harmless.

### 3.7 `seat_allocations` — the anti-double-booking core

One document per **active allocation** of a seat on a trip:

```js
{
  _id,
  tripId, seatNo: "2A-14", classCode: "2A",
  status: "held" | "booked",
  bookingId,
  expiresAt: Date?,        // set for "held", cleared on "booked"
  createdAt, updatedAt
}
```

Indexes:
- **partial unique `{ tripId: 1, seatNo: 1 }`** with
  `partialFilterExpression: { status: { $in: ["held", "booked"] } }`
  → **the database itself rejects a second active allocation of the same seat.**
- `{ bookingId: 1 }` (release all seats of a booking)
- `{ tripId: 1, status: 1 }` (availability recount)
- TTL `{ expiresAt: 1 }` with `expireAfterSeconds: 0` — **safety net only** for orphaned holds; the authoritative release path is `BookingExpiry` (TTL deletion is asynchronous and could otherwise race a payment). Held allocations are always released with their booking first.

**Why partial-unique + status instead of one-doc-per-seat?** A state-machine doc (`{tripId,seatNo}` always present) also works and was considered; the partial-unique design keeps *history* (released rows can be kept briefly for audit) and still guarantees exclusivity for active states. Trade-off documented; correctness is equivalent.

### 3.8 `bookings`

```js
{
  _id,
  bookingNumber: "RW-8F3K2Q9T",     // unique, human-shareable (nanoid)
  userId, tripId, scheduleId, trainId, routeId, tripDate: "2026-12-15",
  journey: { fromStationId, toStationId },        // snapshot refs
  classCode: "2A",
  seats: ["2A-14", "2A-15"],        // snapshot of allocated seats
  passengers: [ { name, age, gender, idProof?: {type, number} } ],  // 1 per seat
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "EXPIRED" | "PAYMENT_FAILED",
  paymentStatus: "UNPAID" | "AUTHORIZED" | "PAID" | "FAILED" | "REFUNDED" | "PARTIALLY_REFUNDED",
  price: {                          // SERVER-COMPUTED, frozen at creation
    currency: "usd",
    baseFare: 12000, perSeatFare: 15000, seats: 2,
    subtotal: 30000, fees: 1500, total: 31500,   // minor units
    fareVersion: 1
  },
  idempotencyKey: "uuid",           // unique (client-supplied, per user)
  expiresAt: Date,                  // PENDING only; cleared on confirm
  confirmedAt, cancelledAt, cancellationReason,
  refund: { totalRefunded: 0, policyTier: "50%", eligibleUntil: Date },
  createdAt, updatedAt
}
```
Indexes:
- **unique `bookingNumber`**
- **unique partial `{ userId: 1, idempotencyKey: 1 }`** (`partialFilterExpression: { idempotencyKey: { $exists: true } }`) — client retries create no duplicate booking
- `{ userId: 1, createdAt: -1 }` (booking history)
- `{ status: 1, expiresAt: 1 }` (expiry job: `{status:"PENDING", expiresAt:{$lte: now}}`)
- `{ tripId: 1, status: 1 }` (trip manifests)
- TTL on `expiresAt`? **No** — bookings must be retained for history; the expiry job clears/updates `expiresAt` semantics (job only *reads* expired PENDING rows; after transition it nulls `expiresAt`).

### 3.9 `payments`

```js
{
  _id,
  bookingId,                        // unique in v1 (one payment attempt chain per booking)
  stripePaymentIntentId: "pi_...",  // unique
  amount, currency,
  status: "requires_payment_method" | "requires_confirmation" | "processing"
        | "succeeded" | "failed" | "canceled",
  capturedAt, failureMessage?,
  refunds: [ { stripeRefundId: "re_...", amount, reason, status, initiatedBy, createdAt } ],
  rawLatestEventId?, createdAt, updatedAt
}
```
Indexes: unique `stripePaymentIntentId`; unique `bookingId`; `{ status: 1 }`.

### 3.10 `payment_events` (webhook idempotency)

```js
{ _id, stripeEventId: "evt_...", type: String, processedAt: Date, outcome: "applied"|"duplicate"|"ignored", payloadHash }
```
- **unique `stripeEventId`** → insert-first pattern: duplicate webhook delivery hits the unique index and is acknowledged with 200 without reprocessing.
- TTL `{ processedAt: 1 }` `expireAfterSeconds: 2592000` (30 days).

### 3.11 `tickets`

```js
{
  _id,
  ticketNumber: "RW-T-7QK2M9X4",   // unique
  bookingId,                       // unique (1 ticket per booking in v1)
  tripId, seats, passengers,        // snapshots (ticket readable even if booking later cancelled — with status)
  status: "ISSUED" | "CANCELLED" | "USED",
  qrPayload: signed string,        // ticketNumber + HMAC (verification integrity)
  issuedAt, voidedAt?
}
```
Indexes: unique `ticketNumber`; unique `bookingId`.

### 3.12 `audit_logs`

```js
{ _id, actorId, actorRole, action: "train.update"|"booking.refund"|...,
  resourceType, resourceId, before?, after?, ip, userAgent, requestId, createdAt }
```
Indexes: `{ actorId: 1, createdAt: -1 }`; `{ resourceType: 1, resourceId: 1 }`; `{ createdAt: -1 }`. Written for **every** admin/operator mutation (and payment/cancellation events).

### 3.13 `settings` (single-doc singleton)

```js
{ _id: "app", currency: "usd", bookingWindowDays: 60, holdMinutes: 15,
  maxSeatsPerBooking: 6, refundTiers: [ { minHoursBefore: 24, percent: 100 },
                                        { minHoursBefore: 2,  percent: 50 },
                                        { minHoursBefore: 0,  percent: 0 } ],
  paymentGraceMinutes: 10, updatedAt, updatedBy }
```
Read with short TTL cache (60 s) in services.

### 3.14 `job_leases`

```js
{ _id: "booking-expiry", owner: "api-instance-x", expiresAt: Date }
```
Unique per job name; `findOneAndUpdate` with `expiresAt < now` acquires the lease — prevents concurrent job execution across replicas.

## 4. Transaction strategy

| Operation | Transaction? | Notes |
|-----------|-------------|-------|
| Create booking (hold) | **Yes** | allocate seats (inserts) + decrement `inventory.held` + insert booking |
| Confirm payment (webhook) | **Yes** | payment update + `held→booked` counters + booking CONFIRMED + ticket insert |
| Expire booking | **Yes** | delete active holds + decrement `held` + booking EXPIRED |
| Cancel + refund | **Yes (DB part)** | release seats, restore counters, booking CANCELLED, refund record. **Stripe refund API call happens after commit**; if it fails → mark `refund.pending` and let Reconciler retry (never hold a transaction open across an external HTTP call) |
| Search / read | No | reads are non-destructive; counters make reads consistent enough |
| Master-data CRUD | Usually single-doc | multi-doc (e.g., route + stop reorder) wrapped in a txn |

**Rules**: transactions are short, no external I/O inside them, `writeConcern: "majority"`, retry transient errors (`TransientTransactionError` label) with backoff.

## 5. Invariants (what the schema guarantees)

1. **I1 — No duplicate active seat**: partial unique index on `seat_allocations(tripId, seatNo)` for `held|booked`.
2. **I2 — No overbooking**: `inventory[c].held + booked ≤ total` enforced by conditional updates:
   ```js
   db.trips.findOneAndUpdate(
     { _id: tripId, [`inventory.${c}.held`]: { $lt: total } },
     { $inc: { [`inventory.${c}.held`]: 1 } }, { session }
   )
   // null result → InsufficientSeats (409), abort transaction
   ```
   (Plus the seat insert; both must succeed or the txn aborts.)
3. **I3 — Unique trip instance**: unique `(scheduleId, date)`.
4. **I4 — Unique booking identity**: unique `bookingNumber`, unique `(userId, idempotencyKey)`.
5. **I5 — Payment traceability**: unique `stripePaymentIntentId`, unique `bookingId` on payments; unique `stripeEventId` on payment_events.
6. **I6 — Money integrity**: integer minor units; totals computed server-side from fare rules; frozen on booking.
7. **I7 — Role scope**: every operator-owned doc carries `operatorId`; queries in operator routes *must* filter by it (enforced in service layer + covered by index).

## 6. Relationship summary table

| From | To | Cardinality |
|------|----|-------------|
| user | bookings | 1 : N |
| user (operator) | trains | 1 : N |
| route | stops → station | 1 : N (ordered) |
| train | classes/layouts | 1 : N |
| schedule | train, route | N : 1 |
| trip | schedule | N : 1 |
| trip | seat_allocations | 1 : N (active ≤ total seats) |
| booking | trip | N : 1 |
| booking | seat_allocations | 1 : N |
| booking | payment | 1 : 1 |
| payment | refunds | 1 : N (embedded) |
| booking | ticket | 1 : 1 |

## 7. Data growth estimates (sanity check)

- 100 trains × 1 schedule/day × 60-day window ≈ 6,000 trips; × 500 seats = 3M seat docs *if all seats materialized* — **we only create allocation docs on demand**, so actual count = seats actually held/booked (~10⁵ range). Well within single-cluster comfort.
- bookings ≈ 10⁵–10⁶/year → fine with proper indexes; archive `EXPIRED`/old bookings to a cold collection after 2 years if needed (v2 concern).
