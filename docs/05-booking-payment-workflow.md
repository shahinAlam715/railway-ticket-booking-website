# 05 — Booking & Payment Workflow

The correctness of the whole system lives in this document. Two state machines + three transactional transitions + one webhook authority.

## 1. State machines

### 1.1 Booking

```
                 ┌────────────────────────────────────────────┐
                 │                                            ▼
  (create) ──► PENDING ──payment succeeded──► CONFIRMED ──cancel──► CANCELLED
                 │  ▲                            │                   ▲
                 │  │ re-book (new booking)      │ trip cancelled    │
        expiresAt│  │                            ▼                   │
        reached  │  └──────────────────── EXPIRED ◄──(admin)─────────┤
                 │                                                  │
                 ├──payment failed (retryable within window)────────┤
                 ▼                                                  │
          PAYMENT_FAILED ──expiresAt──► EXPIRED ────────────────────┘
```

- Allowed transitions are enforced by **conditional updates** (`findOneAndUpdate({ _id, status: "PENDING" }, { $set: { status: "CONFIRMED" } })` → null means someone else transitioned → abort). Never `save()` after a read.
- `CANCELLED` is terminal. Refund state is tracked separately in `paymentStatus` (`PAID → PARTIALLY_REFUNDED / REFUNDED`).

### 1.2 Payment (`payments.status` mirrors Stripe)

```
requires_payment_method → requires_confirmation → processing → succeeded
                                                   └────────→ failed
any non-terminal → canceled
succeeded → (refund) → refunds[] appended; paymentStatus on booking = REFUNDED | PARTIALLY_REFUNDED
```

**Authority**: Stripe webhooks are the only writers of `succeeded/failed/canceled`. The client's `payment_element` success callback only *triggers refetch* of the booking.

### 1.3 Seat allocation

```
(free — no doc) ──hold──► held ──payment──► booked ──cancel──► (doc released/deleted)
                          │
                          └──expire/fail──► (doc released)
```
Released docs are deleted (or status→`released` for short-term audit); the **partial unique index only guards `held|booked`**, so a seat becomes re-bookable the instant it's released.

### 1.4 Trip

`scheduled → boarding → departed → completed`, plus `cancelled` (admin action; cascades).

---

## 2. Core flows

### 2.1 Flow A — Search & seat selection (read-only)

```
Client                      API                        Mongo
  │ GET /trips/search         │                           │
  │──────────────────────────►│ validate query (Zod)      │
  │                           │ fare = computeFare(...)   │
  │                           │ availability = total-held-booked (trip doc)
  │                           │──────────────────────────►│ trips+schedules indexed query
  │◄────── results ───────────│                           │
  │ GET /trips/:id/seat-map   │                           │
  │──────────────────────────►│ trip + active allocations │
  │◄──── seats w/ statuses ───│                           │
```
No locks needed; seat statuses may be slightly stale — **the create-booking transaction is the arbiter**.

### 2.2 Flow B — Create booking (hold seats) — TRANSACTION T1

```
Client                                API                              Mongo (txn)
  │ POST /bookings + Idempotency-Key    │                                │
  │────────────────────────────────────►│ 1. auth + Zod validate        │
  │                                     │ 2. BEGIN txn                  │
  │                                     │ 3. idempotency check:         │
  │                                     │    existing booking w/ key? ──►│ unique(userId,idempotencyKey)
  │                                     │    → return it (200)           │
  │                                     │ 4. fare = computeFare(route…)  │  ← server price, client's
  │                                     │                                │    price NEVER read
  │                                     │ 5. inventory guard:           │
  │                                     │    held+booked < total?  ─────►│ conditional $inc on trips
  │                                     │    (null → abort, 409)         │
  │                                     │ 6. insert seat_allocations    │◄── partial unique index
  │                                     │    (dup key → abort, 409)     │    rejects double-booking
  │                                     │ 7. insert booking { PENDING,  │
  │                                     │    price snapshot, expiresAt }│
  │                                     │ 8. COMMIT                     │
  │◄── 201 { booking, price, expiresAt } │                                │
```

**Failure handling**: any step failing → abort txn → seats and counters untouched → mapped error (409/500). Retries are safe because of the idempotency key.

**Why both the counter check and the unique index?** The counter prevents overbooking efficiently (single atomic doc op, no scan); the unique index prevents the same seat going to two bookings even if counters drift. Belt and suspenders — each alone would be insufficient (counter without index = race on seat reuse; index without counter = expensive sold-out detection).

### 2.3 Flow C — Payment — TRANSACTION T2 (in webhook)

```
Client                API                    Stripe                 Mongo
  │ POST /bookings/:bn/payment-intent        │                        │
  │────────────────────────►│ verify owner, PENDING, not expired       │
  │                         │ amount = booking.price.total  (frozen)  │
  │                         │ create PI (metadata bookingNumber) ──────►│
  │                         │ persist pi id ───────────────────────────►│ payments
  │◄─ { clientSecret, amount } │                  │                     │
  │                                                 │                     │
  │ [Stripe Elements: user enters card, confirms]   │                     │
  │────────────────────────────────────────────────►│                     │
  │                                                 │ charge             │
  │◄─ client sees "success" (UNTRUSTED — only       │                     │
  │   triggers TanStack Query refetch)              │                     │
  │                                                 │ signed webhook      │
  │                         POST /payments/webhook ◄─│                     │
  │                         │ verify signature      │                     │
  │                         │ insert payment_events │ (unique evt id) ───►│ dup? → 200, done
  │                         │ BEGIN txn (T2)        │                     │
  │                         │  1. payment.status=succeeded ──────────────►│
  │                         │  2. seats held→booked, $inc booked/        │
  │                         │     $dec held on trip ─────────────────────►│
  │                         │  3. booking PENDING→CONFIRMED              │
  │                         │     (conditional; if not PENDING →        │
  │                         │      handle race, see §3.3)               │
  │                         │  4. insert ticket (unique ticketNumber) ──►│
  │                         │  5. COMMIT             │                     │
  │                         │  6. audit_log          │                     │
  │◄─ UI refetch GET /bookings/:bn → CONFIRMED + ticket │                  │
```

**Key rules**
- Amount comes from the **booking's frozen price**, computed by the server. Client-supplied amounts are ignored entirely.
- Webhook signature verified with raw body (`express.raw` on this route only).
- Event processed exactly-once via `payment_events` unique insert (insert-first, then process, inside the same txn where possible).
- **No external HTTP calls inside the transaction.**

### 2.4 Flow D — Expiry of unpaid bookings — TRANSACTION T3 (worker, every 30 s)

```
BookingExpiry job (lease-guarded):
  find bookings { status: PENDING, expiresAt <= now } limit 50
  for each (own small txn):
    1. conditional update: PENDING → EXPIRED (null → skip; already transitioned)
    2. delete seat_allocations where bookingId (active states)
    3. trip: $inc held -1 per class (guarded $gte)
    4. payment: if PI exists → stripe.paymentIntents.cancel(pi)  [after commit]
  COMMIT
```
Result: seats return to inventory promptly; the partial unique index frees them for immediate re-booking.

### 2.5 Flow E — Cancellation & refund

```
Client POST /bookings/:bn/cancel
  API:
   1. ownership + status check (CONFIRMED or PENDING-with-payment-race → 409 if invalid)
   2. compute policy: hours before departure vs settings.refundTiers → refundPercent
   3. TRANSACTION T4:
        - conditional booking → CANCELLED (+ refund snapshot, policyTier)
        - delete active seat allocations (tripId+bookingId)
        - trip counters: held/booked −1 (guarded)
        - append refund record status:"pending" to payment
        - audit_log
      COMMIT
   4. AFTER commit: stripe.refunds.create({ paymentIntent, amount }) ← external call
        success → refund.status:"succeeded", booking.paymentStatus=REFUNDED/PARTIALLY_REFUNDED
        failure → refund stays "pending"; Reconciler retries with backoff (never lose money state)
   5. 200 response with refund quote/result
```
**Why DB-first then Stripe?** Transaction must be short and must not wait on network I/O. If Stripe call fails, the booking is already safely cancelled with a durable `pending` refund obligation — the reconciler guarantees eventual refund. (Alternative — Stripe-first — risks: seats released without refund record if process dies. Our order fails safe: money owed is durably tracked.)

**Trip-level cancellation (admin)**: same transition per booking in batched transactions, then loop Stripe refunds post-commit; report any `pending` refunds on completion.

### 2.6 Flow F — E-ticket generation

- Issued **inside T2** (webhook confirm): `ticketNumber = "RW-T-" + base32(nanoid)`, QR payload = `ticketNumber.hmacSignature` (prevents forged QR pointing at real numbers).
- `GET /bookings/:bn/ticket?format=html|pdf` — ownership-checked; printable HTML (print CSS) + PDF via server-side renderer.
- Verification: `GET /tickets/:tn/verify` (public, rate-limited, masked PII) → TTE enters/ scans ticket number → `{ valid: true, status: "ISSUED", train, date, seats, masked name }`.

---

## 3. Race conditions and how each is closed

| # | Race | Defense |
|---|------|---------|
| 3.1 | Two users pick the same seat simultaneously | Partial unique index → second insert gets `E11000` → txn aborts → 409 `SEAT_TAKEN` |
| 3.2 | Oversell (more holds than seats) | Conditional `$inc` with `held < total` guard inside txn → null → 409 |
| 3.3 | Webhook arrives **after expiry** (user paid at the last second; seats already released) | T2 conditional `status: PENDING` fails → **auto-recovery**: attempt to re-acquire the same seats (fresh inserts); if available → proceed to CONFIRMED; if taken → auto-refund full amount (`stripe.refunds.create`) + booking → `CANCELLED` with reason `PAYMENT_AFTER_EXPIRY`. Never keep money without a ticket. |
| 3.4 | Duplicate webhook delivery | `payment_events` unique `stripeEventId` → 200, no-op |
| 3.5 | Webhook vs user cancel simultaneous | Conditional transitions serialize: whoever wins the `findOneAndUpdate` decides; loser observes final state and no-ops (cancel after confirm → cancel path sees CONFIRMED and proceeds per rules; confirm after cancel → 3.3-style recovery: refund) |
| 3.6 | Two cancel requests | Conditional `CONFIRMED → CANCELLED`; second gets null → 409 (no double refund) |
| 3.7 | Idempotent booking retry (network retry) | unique `(userId, idempotencyKey)` → returns original booking |
| 3.8 | Payment-intent endpoint called twice | Return existing PI for the booking (unique `bookingId` on payments) |
| 3.9 | Counter drift (bug/abort edge) | Reconciler recomputes from `seat_allocations` and repairs/alerts |
| 3.10 | Trip generated twice by two API replicas | unique `(scheduleId, date)` → upsert conflict = already exists |
| 3.11 | Job runs twice concurrently | `job_leases` findOneAndUpdate lease acquisition |
| 3.12 | Client tampers with price/status | Server computes both; client values are never read (only IDs/seats/passenger data) |

## 4. Booking expiration & unpaid reservations — summary

- Holds last `settings.holdMinutes` (default 15) → `booking.expiresAt`.
- `BookingExpiry` every 30 s releases them transactionally (authoritative).
- TTL index on `seat_allocations.expiresAt` is a *safety net* for orphaned holds (e.g., crash mid-transaction remnants), not the primary mechanism.
- Payment grace: if a PI exists but webhook hasn't arrived by `expiresAt − 1 min`, expiry job first queries Stripe PI status (read-only, outside txn) to avoid expiring an in-flight successful payment; worst case → 3.3 recovery handles it.

## 5. Refund policy engine

```
refundPercent = highest tier where hoursBeforeDeparture >= tier.minHoursBefore
refundAmount  = floor(payment.total * refundPercent / 100)   // integer minor units
```
- Policy read from `settings` **at cancellation time** and frozen onto the booking (`refund.policyTier`).
- Admin manual refunds (6.10) can override percent (min 0, max paid) — always audit-logged.
- All Stripe refunds idempotent via `refund.reason + idempotencyKey = bookingNumber + cancelCount`.

## 6. Invariants checklist (what tests must prove)

- [ ] Concurrent creation of the same seat → exactly one 201, others 409 (integration test with N parallel requests).
- [ ] Holds never exceed `total` under concurrency (property/load test).
- [ ] Expired bookings release seats within 60 s.
- [ ] Webhook replay (same event) → single state change.
- [ ] Payment after expiry → ticket or full refund, never silent money capture.
- [ ] Cancel → exactly one refund of correct policy amount.
- [ ] Client-sent fake `price`/`status` fields → ignored (request schema strips unknown keys — Zod `.strict()`).
