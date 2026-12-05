# 06 — Security Risks & Concurrency Problems

## Part 1 — Threat model & security controls

### 1. Assets to protect
- User credentials/sessions (Better Auth)
- Payment integrity (amounts, status, refunds)
- Inventory integrity (seat allocations)
- PII (passenger names, ages, ID proofs)
- Operator data scoping (business confidentiality)
- Admin power (full system control)

### 2. Risk register

| # | Risk | Severity | Mitigation (designed in) |
|---|------|----------|--------------------------|
| S1 | **Price tampering** — client sends `total: 1` | Critical | Client price fields are **never read**. Zod request schemas are `.strict()` (unknown keys stripped/rejected). Amount computed server-side from `settings` + fare rules, frozen on booking, used at PI creation. |
| S2 | **Forged "payment success"** | Critical | Only Stripe **signed webhooks** mutate payment/booking state. Signature verified against raw body. Client success callback only triggers refetch. |
| S3 | **Webhook replay/spoof** | Critical | `Stripe-Signature` verification (HMAC + timestamp tolerance); `payment_events` unique event ID for exactly-once. |
| S4 | **IDOR on bookings/tickets** | High | Repository queries for user-scoped resources always include `userId: session.userId`; ownership check before any detail/cancel/ticket response. Automated tests attempt cross-user access → 404/403. |
| S5 | **Operator privilege escalation** (operator mutates others' trains) | High | Every operator query filters `operatorId = session.userId` **in the query**, never post-filter. Resource ownership verified server-side on update. Admin-only fields (`operatorId`, `role`) excluded from operator update schemas. |
| S6 | **Role escalation via signup** | High | Sign-up schema hardcodes role `passenger`; role changes only via admin endpoint (itself admin-guarded) or Better Auth admin plugin guarded by middleware. Last admin cannot be demoted. |
| S7 | **Session security** | High | Better Auth: hashed passwords (argon2/bcrypt), secure/HttpOnly/SameSite cookies, session rotation, CSRF protection via SameSite + origin checks. Production served same-origin through BFF proxy (avoids cross-site cookie pitfalls). |
| S8 | **SQL/NoSQL injection** | High | No string-built queries; Mongo driver with typed filters; Zod-validated primitives only; never pass raw user objects into queries. |
| S9 | **XSS** (passenger names rendered) | High | React auto-escaping; no `dangerouslySetInnerHTML` for user data; e-ticket QR/PDF rendered server-side with escaping; CSP headers. |
| S10 | **Brute force / credential stuffing** | High | Rate limits on auth (10/15min/IP), Better Auth lockout config, generic error messages (no user enumeration), optional CAPTCHA seam later. |
| S11 | **Seat squatting / inventory DoS** | Medium | Rate limit `POST /bookings` per user; holds expire in 15 min; max seats per booking; per-user concurrent-hold cap (e.g., ≤ 3 active PENDING bookings) enforced in service. |
| S12 | **Secrets leakage** | High | Env-only secrets, Zod-validated boot config, `.env` gitignored, pino redaction of `cookie`/`authorization`/PI fields, no secrets in client bundles (`NEXT_PUBLIC_*` never contains secrets). |
| S13 | **CORS misconfiguration** | Medium | Explicit allowlist env (`CORS_ORIGINS`), `credentials: true`, no `*` in credentialed mode; production uses same-origin proxy so CORS is deny-by-default. |
| S14 | **CSRF** | Medium | SameSite cookies + SameOrigin proxy; state-changing endpoints also require JSON content-type (pre-simple-request CSRF). |
| S15 | **PII exposure in logs/verify endpoint** | Medium | Log redaction; verify endpoint returns masked names (`R*** S***`) and no ID proofs; rate-limited. |
| S16 | **Audit gap** (insider abuse) | Medium | `audit_logs` on all admin/operator mutations + payment/cancellation events; append-only (no update/delete endpoints). |
| S17 | **Dependency/supply chain** | Medium | Lockfile, `npm audit` in CI, minimal dependency count, no eval-style libs. |
| S18 | **Denial of service via search** | Low | Indexed queries only, pagination caps, rate limit, no unbounded result sets. |
| S19 | **Stripe key misuse** | High | Separate publishable/secret/webhook keys per env; webhook secret required at boot in production; restricted-mode Stripe keys stored in env/secret manager. |
| S20 | **Missing security headers** | Low | Helmet: CSP, HSTS (prod), X-Content-Type-Options, frame-options; referrer policy. |

### 3. Authorization matrix (authoritative)

| Resource / action | Passenger | Operator (own) | Operator (other) | Admin |
|---|---|---|---|---|
| Search / seat map | ✅ | ✅ | ✅ | ✅ |
| Create booking (own) | ✅ | ✅ | ✅ | ✅ |
| View/cancel own booking | ✅ | ✅ | ✅ | ✅ |
| View others' bookings | ❌ 404 | ❌ 404 | ❌ 404 | ✅ |
| Trains CRUD | ❌ 403 | ✅ (owner) | ❌ 403 | ✅ |
| Schedules CRUD | ❌ 403 | ✅ (own trains) | ❌ 403 | ✅ |
| Trip manifest | ❌ 403 | ✅ (own trips) | ❌ 403 | ✅ |
| Stations/routes CRUD | ❌ 403 | ❌ 403 | ❌ 403 | ✅ |
| Refund (manual) | ❌ 403 | ❌ 403 | ❌ 403 | ✅ |
| User/role management | ❌ 403 | ❌ 403 | ❌ 403 | ✅ |
| Settings / audit logs | ❌ 403 | ❌ 403 | ❌ 403 | ✅ |

Enforcement: middleware (`requireRole`) **plus** service-level ownership checks (defense in depth — a missing role guard must not become an IDOR).

### 4. Security engineering practices in code
- Central error handler never leaks stack traces in production responses (request ID correlates to logs).
- Zod `.strict()` on all mutating bodies.
- HTTP status discipline (401 vs 403 vs 404 vs 409) to avoid information disclosure *and* to make clients correct.
- Structured audit + request IDs make incidents traceable.
- CI: typecheck, lint, unit tests, integration tests (Mongo replica set), `npm audit`.

---

## Part 2 — Concurrency problems (complete enumeration)

### C1. Double booking of one seat
**Scenario**: two browsers submit `2A-14` at the same millisecond.
**Mechanism**: both transactions insert `seat_allocations`; partial unique index `{tripId, seatNo}` (active states) → second gets `E11000` → abort → 409.
**Guarantee**: DB-level, not application-level. Test: N parallel identical requests ⇒ exactly one 201.

### C2. Overbooking a trip
**Scenario**: last seat, 50 concurrent holds.
**Mechanism**: conditional atomic decrement inside txn:
`findOneAndUpdate({_id, inventory.2A.held: {$lt: total}}, {$inc: {held: 1}})` — only `total` decrements succeed; rest get null → 409 `INSUFFICIENT_SEATS`.
**Guarantee**: `held + booked ≤ total` always (reconciler verifies periodically).

### C3. TOCTOU on availability checks
**Scenario**: seat map showed "available" 2 s ago.
**Mechanism**: reads are advisory only; the **transaction** re-validates. UI shows optimistic state; 409 triggers seat-map refetch (TanStack Query invalidation).

### C4. Expiry vs payment race
**Scenario**: user pays at second 899 of a 900 s hold; webhook lands after expiry job already released seats.
**Mechanism**: T2's conditional `PENDING → CONFIRMED` fails → recovery branch: try re-acquire seats; success → confirm; failure → **full auto-refund** + `CANCELLED(PAYMENT_AFTER_EXPIRY)`.
**Rule**: money never silently captured without a ticket.

### C5. Double refund
**Scenario**: user double-clicks cancel; or admin refunds while user cancels.
**Mechanism**: conditional `CONFIRMED → CANCELLED` (one winner); refund record created inside same txn; Stripe refund uses idempotency key → at most one charge refunded.

### C6. Duplicate webhook deliveries
**Mechanism**: insert `payment_events` (unique `stripeEventId`) first; conflict → acknowledge 200, skip.

### C7. Booking retry duplication
**Mechanism**: client `Idempotency-Key` → unique partial index `(userId, idempotencyKey)`; replay returns original.

### C8. Concurrent trip generation
**Mechanism**: unique `(scheduleId, date)`; generator uses upsert; conflict = someone else made it.

### C9. Counter drift
**Cause**: historical bugs, manual fixes, TTL deleting a hold without counter adjustment.
**Mechanism**: `Reconciler` recomputes `held/booked` from active allocations and repairs + alerts. Counters are a *cache of the truth*; allocations are the truth.

### C10. Job double-execution across API replicas
**Mechanism**: `job_leases` — `findOneAndUpdate({_id: job, expiresAt: {$lt: now}}, {$set: {owner, expiresAt: now+lease}})`; only one instance wins; lease expiry allows failover if a replica dies.

### C11. Read-modify-write on booking status
**Pattern banned**: `booking.status = X; booking.save()`.
**Required**: conditional update with expected current state; null result → re-read → decide or 409.

### C12. Long-running transactions / external I/O in txn
**Rules**: no Stripe/network calls inside transactions; batch sizes bounded (expiry job processes ≤ 50 per loop); txn time monitored (slow txn logging).

### C13. Trip cancellation while bookings are being made
**Mechanism**: trip status checked inside the booking transaction (`status: "scheduled"` guard in the conditional trip update) → booking aborts with `TRIP_CANCELLED` 409.

### C14. Seat released while ticket still shown
**Mechanism**: ticket status transitions to `VOIDED` in the same transaction as cancellation (ticket readable but clearly marked cancelled).

---

## Part 3 — Residual risks accepted (documented)

1. **Webhook processing is inline** (v1): a Stripe retry storm could add latency; mitigated by fast insert-first handling; async queue is the v2 seam.
2. **TTL deletion of orphaned holds** may race a slow payment — covered by C4 recovery (auto-refund), so correctness holds; worst case a user gets refunded instead of a ticket (acceptable, logged as incident metric).
3. **Single-currency, no 3DS orchestration beyond Stripe defaults** — Stripe handles 3DS; SCA edge cases delegated to Stripe.
4. **Mongo replica set is a single point of failure** in dev/small deployments — production uses Atlas multi-AZ.
