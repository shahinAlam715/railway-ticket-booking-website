# 01 — Requirements Analysis

## 1. Functional scope (as specified)

| Area | Requirements |
|------|-------------|
| Identity | Authentication, roles: Passenger, Admin, Railway Operator |
| Master data | Trains, stations, routes management |
| Scheduling | Train schedules, journey search |
| Inventory | Date-based seat availability, seat selection |
| Booking | Ticket booking, booking history |
| Payment | Secure online payments (Stripe) |
| Post-booking | Cancellation + refund workflow, e-ticket generation |
| Consoles | Admin dashboard, Operator dashboard |

## 2. Derived (implied but not explicitly stated) requirements

These are required for the listed features to actually work:

1. **Seat layout model** — "seat selection" implies a seat map per train class (coach layout: rows, columns, aisle, berth type). Without it there is no seat identity.
2. **Concrete trip instances** — a *schedule* is a recurring pattern; availability is per **date**. We need a "trip" (train + date + route) concept to attach inventory to.
3. **Passenger manifest data** — tickets need passenger name, age, gender, and (optionally) ID proof per seat.
4. **Fare model** — price per class per route/segment, taxes/fees, and a frozen price snapshot on the booking.
5. **Booking lifecycle states** — at minimum: pending → confirmed → cancelled/expired/refunded, with payment state orthogonal to booking state.
6. **Hold/expiry mechanism** — unpaid seat reservations must expire and release inventory ("Handle booking expiration and unpaid reservations").
7. **Refund policy** — cancellation refunds need a rule (full/partial based on time-before-departure) or the refund amount is arbitrary.
8. **Ticket identity** — unique ticket number, scannable/verifiable artifact (QR + printable/PDF e-ticket).
9. **Authorization scoping for Operators** — an operator must only manage *their own* trains/routes, not all data (otherwise role is meaningless).
10. **Pagination, filtering, sorting** on all list endpoints (booking history, admin lists).
11. **Audit trail** for admin/operator mutations (who changed what, when).
12. **Idempotency** for booking creation and payment processing (retries must not double-charge or double-book).
13. **Rate limiting** on auth, search, and booking endpoints.
14. **Trip generation** — something must materialize trips from schedules (scheduled job + lazy backfill).
15. **Reconciliation** — a background job that detects drift between seat counters, allocations, and Stripe.

## 3. Missing requirements / ambiguities (need decisions)

| # | Question | Options | Recommended default |
|---|----------|---------|---------------------|
| M1 | Currency & locale | USD / INR / multi-currency | Single configurable currency (env `APP_CURRENCY`), default `USD`. Railway domain suggests INR — confirm. |
| M2 | Fare complexity | Flat per class / per-segment distance-based / dynamic pricing | Flat base fare per class per route + fixed multiplier per class. Dynamic pricing out of scope v1. |
| M3 | Trip type | One-way only / round trip | One-way search in v1; data model allows round trip later (two bookings). |
| M4 | Search window | How far in advance can users book? | Booking window configurable (default 60 days), no same-day booking after departure time. |
| M5 | Cancellation policy | Time-based tiers? | Configurable tiers in `settings` (e.g., >24h: 100% refund, 2–24h: 50%, <2h: 0%), admin-editable. |
| M6 | Refund mechanics | Stripe refund to original payment method | Original payment method, full or partial via Stripe Refund API. |
| M7 | Notifications | Email/SMS for confirmation, cancellation | **Out of scope v1** — e-ticket downloadable from booking history. Design leaves a hook (`notification` events). |
| M8 | E-ticket format | HTML print view / PDF / both | Both: server-rendered printable HTML + PDF download; QR encodes ticket number + verification URL. |
| M9 | Ticket verification | How does TTE (conductor) verify? | Public verification page `GET /tickets/:ticketNumber/verify` returning limited masked data. |
| M10 | Timezone | Station-local times? | Store all times in **UTC**; store station `timezone`; display localized in UI. Trip `date` is the calendar date at origin station. |
| M11 | Seating across classes | Can one booking span classes? | v1: one booking = one trip + one class + 1..6 seats of the same class. Simplifies inventory. Confirm. |
| M12 | Booking changes | Date/seat change (modification) | Out of scope v1 — cancel + rebook. |
| M13 | Standing/general class | Unreserved (sleeper/general) cars? | **All seats are reserved** in v1 (numbered seats). Unreserved capacity is a major complexity add. |
| M14 | Multi-leg journeys | Transfers/connections | Out of scope v1 — direct routes only (search filters routes where origin precedes destination). |
| M15 | Admin impersonation | Support tooling | Out of scope v1. |
| M16 | Expected scale | Concurrent users, trains | Design targets ~10^4 concurrent seekers, ~10^2 concurrent bookings on a popular trip — single Mongo replica set + stateless API horizontally scaled. |

## 4. Assumptions (unless you override)

- **A1. Monorepo** with `apps/web` (Next.js), `apps/api` (Express), `packages/contracts` (Zod schemas + shared types) using npm workspaces. "Separate applications" is satisfied while enabling type-safe contracts.
- **A2. MongoDB transactions require a replica set.** Local dev runs a single-node replica set (`mongod --replSet rs0` or `mongodb-memory-server` with replSet). This is non-negotiable for the correctness model.
- **A3. Better Auth owns auth collections** (`user`, `session`, `account`, `verification`) via its MongoDB adapter; domain collections reference `user._id`. Role lives on the Better Auth user record (`user.role`, using the admin plugin) with app-level middleware enforcing it.
- **A4. Stripe in test mode** first; webhook forwarding via `stripe listen` in dev.
- **A5. Single-region deployment**, API stateless, horizontally scalable; MongoDB Atlas (or self-hosted replica set) with PITR.
- **A6. Seats are uniquely identified per trip** as strings (e.g., `S1-32`, `A2-14`), derived from the train's class layout config.
- **A7. No file/image uploads** in v1 (no station photos, etc.).
- **A8. English-only UI** in v1; i18n-ready string extraction is not required.
- **A9. Password auth only** in v1 (Better Auth supports OAuth later without architectural change).

## 5. Non-functional requirements

| Category | Requirement |
|----------|-------------|
| Correctness | Zero duplicate seat allocations; zero overbooking — enforced by DB constraints, not application checks alone |
| Consistency | All multi-document writes in transactions; invariants recoverable by reconciliation job |
| Security | OWASP Top 10 baseline; server-side price/status authority; signed webhooks; RBAC on every sensitive route |
| Performance | Search p95 < 300 ms (indexed), booking confirm p95 < 500 ms, seat map p95 < 200 ms |
| Availability | API stateless; graceful degradation (search cached, booking fails fast with 503 on DB unavailability) |
| Observability | Structured JSON logs (pino) with request IDs, error tracking, health/readiness endpoints |
| Maintainability | Layered backend (routes → services → repositories), shared contracts, no business logic in controllers |
| Accessibility | WCAG 2.1 AA baseline: keyboard navigable, labeled controls, focus management, contrast, ARIA for seat map |

## 6. Out of scope (v1)

Round trips, multi-leg journeys, dynamic pricing, unreserved classes, notifications, seat/date modification, loyalty, multi-currency, OAuth, mobile apps, offline tickets, admin impersonation.

## 7. Approval needed on

M1 (currency), M3 (one-way), M5 (refund tiers), M11 (single-class booking), M13 (all reserved seats) — everything else has a safe default recorded above.
