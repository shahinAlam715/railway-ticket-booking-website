# 07 — Development Roadmap

> Order is deliberate: **contracts and infrastructure first, then auth, then master data, then the dangerous part (booking/payments) behind tests**, then UI depth, then hardening. Each phase ends with a verifiable acceptance gate.

## Phase 0 — Foundation (½–1 day)
**Deliverables**
- npm workspaces monorepo: `apps/web`, `apps/api`, `packages/contracts`
- TypeScript strict configs, ESLint + Prettier, shared tsconfig
- Local single-node **replica set** Mongo (transaction support)
- `.env.example` for both apps; Zod-validated boot config in API
- CI: typecheck + lint + test skeleton (GitHub Actions)
- README with dev setup

**Gate**: `npm run dev` boots web (3000) + api (4000); `/healthz` → 200; CI green.

## Phase 1 — Contracts & API skeleton (1 day)
**Deliverables**
- `packages/contracts`: error codes, pagination, role/booking/payment enums, station/train/booking schemas
- Express app: middleware chain (request ID, pino logging, helmet, CORS allowlist, rate limiter, JSON), centralized error handler with the uniform envelope, `AppError` hierarchy
- Validation middleware `validate(schema)` consuming contracts
- `/healthz`, `/readyz`

**Gate**: invalid request → 422 with field details; unknown route → 404 envelope; logs carry `requestId`.

## Phase 2 — Authentication & RBAC (1–2 days)
**Deliverables**
- Better Auth + MongoDB adapter mounted via `toNodeHandler` at `/api/auth`
- Roles on user (`adminPlugin`), default `passenger`
- Web: auth pages (sign-up/sign-in), session bootstrap, `useSession` TanStack Query hook
- API middleware: `requireAuth`, `requireRole`, `GET /me`
- Seed script: admin + operator + demo passenger accounts

**Gate**: passenger blocked from a sample admin route (403); session persists across refresh; signup can't self-assign admin.

## Phase 3 — Master data (admin CRUD) (2 days)
**Deliverables**
- Stations, routes (ordered stops validation), trains (class layouts), schedules — full CRUD services + admin API
- `settings` collection + admin settings endpoint
- `audit_logs` middleware for mutations
- Admin console shell: sidebar layout, role-gated routes, data tables with pagination (shadcn/ui), forms with Zod + react-hook-form

**Gate**: admin can build a route → train → schedule through the UI; operator can't touch admin endpoints (403); all mutations audited.

## Phase 4 — Trips, search, seat maps (2 days)
**Deliverables**
- `TripGenerator` job (lease-based) + lazy backfill
- Fare engine `computeFare()` in a **shared domain module** (used by search + booking)
- `GET /trips/search` (indexed), `GET /trips/:id/seat-map`
- Public search UI: from/to/date form (autocomplete stations), results cards, responsive
- Seat map component: accessible grid (ARIA roles, keyboard nav, focus rings), legend, legend for held/blocked

**Gate**: seeded schedule yields trips for next 60 days; search p95 < 300 ms locally; seat map reflects held seats.

## Phase 5 — Booking engine (the core) (3 days)
**Deliverables**
- `POST /bookings` with transactions, partial unique seat index, conditional counters, idempotency key
- `GET /bookings`, `GET /bookings/:bn` (history + detail + `canCancel`/quote)
- `BookingExpiry` worker
- Checkout UI: seat selection → passenger forms (validation) → review with **server price** → create booking → countdown to expiry
- **Concurrency test suite**: parallel same-seat and oversell tests against real replica set

**Gate**: automated tests prove invariants I1/I2 (see DB doc) under N=50 parallel requests; expired holds release ≤ 60 s.

## Phase 6 — Payments (Stripe) (2 days)
**Deliverables**
- PaymentIntent endpoint (server amount), Stripe Elements checkout (test mode)
- Webhook route with raw-body signature verification, `payment_events` idempotency, T2 transaction (confirm + ticket)
- `Reconciler` job (counter repair + stuck-payment detection)
- Payment-failure UI states, webhook forwarding in dev (`stripe listen`)

**Gate**: full test-mode happy path (card 4242) → CONFIRMED; webhook replay test → no double confirm; fake client `amount` ignored; payment-after-expiry recovery test passes.

## Phase 7 — Cancellation, refunds, e-tickets (2 days)
**Deliverables**
- Policy engine (refund tiers from settings), cancel endpoint (T4 txn + post-commit Stripe refund + retry via reconciler)
- Ticket issuance (T2), printable HTML + PDF, QR + public verify endpoint
- Admin manual refund, admin trip cancellation cascade
- Booking history UI: cancel flow with refund quote, ticket view/print

**Gate**: cancel → exactly one refund of policy amount (Stripe dashboard verifies); trip cancel → all bookings refunded; verify endpoint works with masked PII.

## Phase 8 — Dashboards & reports (2 days)
**Deliverables**
- Admin dashboard (bookings/revenue/cancellation metrics, top routes) — chart lib (recharts)
- Operator console: own trains/schedules CRUD, trip manifests, occupancy/revenue reports
- Strict ownership tests (operator A vs operator B fixtures → 403/404)

**Gate**: authorization matrix (security doc §3) covered by automated tests, all green.

## Phase 9 — UX polish & accessibility (1–2 days)
**Deliverables**
- Responsive pass (mobile seat map, mobile nav), loading/empty/error states for every query
- A11y: keyboard flows, focus management, aria-live for validation, contrast check
- TanStack Query conventions: query keys, invalidation map, optimistic-free mutations with toast feedback
- Error boundary + 404/500 pages

**Gate**: Lighthouse a11y ≥ 95 on key pages; no console errors; keyboard-only booking possible end-to-end.

## Phase 10 — Hardening, load, deployment (2 days)
**Deliverables**
- Rate-limit tuning, security headers, log redaction audit, env/secrets review
- Load test (k6/autocannon) on search + booking hot path; fix hotspots
- Concurrency soak test (randomized bookings/cancels/expiries asserting invariants)
- Production deployment config, reverse-proxy config, Stripe webhook registration runbook
- Runbooks: deploy, rollback, reconcile-alert response

**Gate**: invariants hold under soak; `npm audit` clean; staging end-to-end with Stripe test mode; sign-off checklist complete.

---

## Milestone summary

| Milestone | Phases | Demo |
|-----------|--------|------|
| M0 Foundation | 0–1 | Healthy API skeleton with contracts |
| M1 Identity | 2 | Three roles logging in correctly |
| M2 Catalog | 3–4 | Search seeded routes, see seat maps |
| M3 Booking | 5 | Hold seats, see expiry release them |
| M4 Payments | 6 | Real test-mode card → confirmed ticket |
| M5 Full lifecycle | 7 | Cancel → refund → voided ticket |
| M6 Consoles | 8 | Admin + operator dashboards |
| M7 Ship | 9–10 | Production-ready deployment |

**Total estimate: ~17–20 focused engineering days** for v1.

## Testing strategy by layer
- **Unit**: fare engine, refund policy, state-machine transitions (pure functions)
- **Integration** (real replica-set Mongo): booking transactions, uniqueness races, webhook handler with fixture events
- **E2E** (Playwright): search → book → pay (Stripe test) → ticket → cancel
- **Property/soak**: random operation sequences assert invariants I1–I7

## Definition of done (per feature)
1. Contract schema + validation
2. Service with transaction/guard logic
3. Authorization check (role + ownership)
4. Unit/integration tests incl. failure paths
5. Audit log (if mutation)
6. UI with loading/error/empty states + a11y
7. Docs updated
