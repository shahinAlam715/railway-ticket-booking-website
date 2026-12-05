# 08 — Project Structure (Monorepo)

npm workspaces separating **frontend** and **backend** applications while sharing **type-safe contracts**.

```
railway/
├── docs/                          # ← this planning folder
│   ├── README.md
│   ├── 01-requirements-analysis.md
│   ├── 02-system-architecture.md
│   ├── 03-database-design.md
│   ├── 04-api-specification.md
│   ├── 05-booking-payment-workflow.md
│   ├── 06-security-and-concurrency.md
│   ├── 07-development-roadmap.md
│   └── 08-project-structure.md
│
├── package.json                   # npm workspaces root: scripts (dev, build, lint)
├── package-lock.json              # dependency lockfile
├── turbo.json                     # (optional) task pipeline caching
├── tsconfig.base.json             # strict shared compiler options
├── .eslintrc.cjs / .prettierrc
├── .gitignore
├── .env.example                   # documented env vars (no secrets)
├── README.md
│
├── apps/
│   ├── api/                       # ══ Express + TypeScript backend ══
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── src/
│   │   │   ├── index.ts           # bootstrap: config → app → server → graceful shutdown
│   │   │   ├── app.ts             # express app assembly (exported for tests)
│   │   │   │
│   │   │   ├── config/
│   │   │   │   ├── env.ts         # Zod-parsed environment (fail fast)
│   │   │   │   └── constants.ts
│   │   │   │
│   │   │   ├── lib/               # infrastructure adapters
│   │   │   │   ├── db.ts          # Mongo client, getDb(), withTransaction() helper + retries
│   │   │   │   ├── logger.ts      # pino + redaction + request-id
│   │   │   │   ├── stripe.ts      # Stripe SDK instance
│   │   │   │   ├── better-auth.ts # auth instance, mongoAdapter, adminPlugin
│   │   │   │   └── ids.ts         # bookingNumber / ticketNumber generators
│   │   │   │
│   │   │   ├── middleware/
│   │   │   │   ├── request-id.ts
│   │   │   │   ├── rate-limit.ts          # per-bucket limiters
│   │   │   │   ├── authenticate.ts        # session → req.user
│   │   │   │   ├── authorize.ts           # requireRole(...) + ownership helpers
│   │   │   │   ├── validate.ts            # Zod: params | query | body
│   │   │   │   ├── cors.ts                # allowlist config
│   │   │   │   ├── audit.ts               # mutation audit writer
│   │   │   │   └── error-handler.ts       # AppError → uniform envelope
│   │   │   │
│   │   │   ├── errors/            # AppError hierarchy + error codes
│   │   │   │   └── index.ts       # ValidationError, NotFoundError, ForbiddenError,
│   │   │   │                     # ConflictError, InsufficientSeatsError, PaymentError...
│   │   │   │
│   │   │   ├── modules/           # ══ domain modules (vertical slices) ══
│   │   │   │   ├── stations/      # station.routes.ts | station.service.ts | station.repo.ts
│   │   │   │   ├── routes/        # + fare rules live with route domain
│   │   │   │   ├── trains/
│   │   │   │   ├── schedules/
│   │   │   │   ├── trips/         # trip.repo, trip-generator, fare engine consumer
│   │   │   │   ├── search/        # search.routes.ts, search.service.ts
│   │   │   │   ├── seats/         # seat-map builder, allocation primitives
│   │   │   │   ├── bookings/      # booking.routes | booking.service | booking.repo
│   │   │   │   │                 #   ← transactions T1/T3/T4 live here
│   │   │   │   ├── payments/      # payment-intent, webhook handler, refunds
│   │   │   │   │                 #   ← transaction T2 lives here
│   │   │   │   ├── tickets/       # issuance, pdf/html render, verify
│   │   │   │   ├── users/         # profile, admin user management
│   │   │   │   ├── settings/
│   │   │   │   ├── audit/
│   │   │   │   └── dashboard/     # admin & operator metrics
│   │   │   │   # each module: *.routes.ts (thin) → *.service.ts (business+txn)
│   │   │   │   #              → *.repo.ts (queries, always txn-aware)
│   │   │   │
│   │   │   ├── jobs/              # background workers (lease-guarded)
│   │   │   │   ├── scheduler.ts   # job registry + lease acquisition
│   │   │   │   ├── trip-generator.ts
│   │   │   │   ├── booking-expiry.ts
│   │   │   │   └── reconciler.ts
│   │   │   │
│   │   │   ├── routes/            # express routers: mount module routers under /api/v1
│   │   │   │   ├── v1.ts
│   │   │   │   └── health.ts
│   │   │   │
│   │   │   └── types/express.d.ts # req.user augmentation
│   │   │
│   │   └── tests/
│   │       ├── unit/              # fare engine, refund policy, state machines
│   │       ├── integration/       # booking races, webhook idempotency (real Mongo RS)
│   │       └── fixtures/          # stripe events, seed data
│   │
│   └── web/                       # ══ Next.js App Router frontend ══
│       ├── package.json
│       ├── tsconfig.json
│       ├── next.config.ts         # rewrites: /api/* → API_URL (BFF proxy)
│       ├── tailwind.config.ts
│       ├── components.json        # shadcn/ui config
│       ├── public/
│       └── src/
│           ├── app/
│           │   ├── layout.tsx             # providers, fonts, header
│           │   ├── page.tsx               # home / search
│           │   ├── (auth)/                # sign-in | sign-up (public)
│           │   ├── search/page.tsx        # results
│           │   ├── trips/[tripId]/        # seat map + checkout steps
│           │   │   ├── page.tsx
│           │   │   └── seat-map.tsx
│           │   ├── checkout/[bookingNumber]/  # passengers → payment
│           │   ├── bookings/              # history (passenger)
│           │   │   └── [bookingNumber]/    # detail, cancel, ticket view/print
│           │   ├── tickets/[ticketNumber]/ # printable e-ticket
│           │   ├── verify/[ticketNumber]/  # public verification
│           │   ├── admin/                 # role-gated admin console
│           │   │   ├── layout.tsx          # guard + sidebar
│           │   │   ├── dashboard/
│           │   │   ├── stations/ routes/ trains/ schedules/
│           │   │   ├── users/ bookings/ settings/ audit/
│           │   ├── operator/              # role-gated operator console
│           │   │   ├── dashboard/ trains/ schedules/ trips/ reports/
│           │   ├── not-found.tsx
│           │   └── error.tsx
│           │
│           ├── features/                  # feature slices (mirrors api modules)
│           │   ├── auth/      (useSession, signOut)
│           │   ├── search/    (useTripSearch, station-autocomplete)
│           │   ├── seats/     (SeatMap component, useSeatMap)
│           │   ├── bookings/  (useCreateBooking, useBooking, useCancelBooking)
│           │   ├── payments/  (CheckoutForm, usePaymentIntent)
│           │   ├── tickets/   (TicketView, PrintableTicket)
│           │   ├── admin/
│           │   └── operator/
│           │
│           ├── lib/
│           │   ├── api-client.ts   # typed fetch: credentials, requestId, error normalization
│           │   ├── query-client.ts # TanStack Query config, query-key factory
│           │   ├── auth.ts         # better-auth react client
│           │   └── utils.ts        # cn(), formatters (money, dates)
│           │
│           ├── components/
│           │   ├── ui/             # shadcn/ui primitives (generated)
│           │   ├── layout/         # header, sidebar, role-nav, mobile-nav
│           │   ├── shared/         # LoadingState, EmptyState, ErrorState,
│           │   │                   # Pagination, ConfirmDialog, CountdownBadge
│           │   └── a11y/           # skip-link, live-region announcer
│           │
│           ├── hooks/              # useDebounce, useMediaQuery, useCountdown
│           ├── styles/             # globals.css
│           └── types/              # view-model types (z.infer from contracts re-exports)
│
└── packages/
    └── contracts/                  # ══ single source of API truth ══
        ├── package.json
        ├── src/
        │   ├── index.ts
        │   ├── common.ts           # pagination, error envelope, ids, date formats
        │   ├── enums.ts            # Role, BookingStatus, PaymentStatus, TripStatus, Gender
        │   ├── errors.ts           # error code enum shared by api + web
        │   ├── station.ts          # schemas + types
        │   ├── route.ts
        │   ├── train.ts           # class layout schema
        │   ├── schedule.ts
        │   ├── trip.ts            # search query/response, seat-map response
        │   ├── booking.ts         # create-booking request (.strict), booking response,
        │   │                      #   cancellation quote
        │   ├── payment.ts
        │   ├── ticket.ts
        │   ├── settings.ts
        │   └── admin.ts           # user mgmt, audit, dashboard DTOs
        └── tests/                 # schema behavior tests
```

## Structural rules (enforced in review)

1. **`apps/web` never imports from `apps/api`** and vice versa — only via `packages/contracts`.
2. **Routes/controllers stay thin**: parse → call service → shape response. No business logic, no queries in routes.
3. **Only services open transactions** (`withTransaction` helper); repositories accept an optional `ClientSession` and never create their own transactions.
4. **Fare and refund-policy logic exist in exactly one place** (domain functions) shared by display and charging paths.
5. **Module boundaries**: cross-module calls go through the other module's service (public API), never its repo.
6. **Env access only through `config/env.ts`** — no `process.env` scattered in code.
7. **Zod schemas in contracts are `.strict()`** for mutations; API validates, web infers — no duplicated hand-written types.
8. **UI states**: every TanStack Query usage handles loading / error / empty explicitly.

## Key dependencies

| Area | Backend | Frontend |
|------|---------|----------|
| Framework | express, better-auth, zod | next, react |
| Data | mongodb, pino, helmet, cors, express-rate-limit | @tanstack/react-query |
| Payments | stripe | @stripe/react-stripe-js, @stripe/stripe-js |
| Validation | zod (via contracts) | zod, react-hook-form, @hookform/resolvers |
| Jobs | (node built-in timers + lease; bullmq later) | — |
| UI | — | shadcn/ui, tailwindcss, lucide-react, recharts |
| Testing | vitest, supertest, mongodb-memory-server(replSet) | vitest, @testing-library/react, playwright |
| PDF/QR (e-ticket) | pdfkit (or puppeteer), qrcode | — |

## Directory naming conventions

- kebab-case everywhere; `*.routes.ts` / `*.service.ts` / `*.repo.ts` suffixes in API modules
- React components PascalCase; hooks `useXxx.ts`
- Query keys: `queryKeys.bookings.detail(bookingNumber)` factory in `query-client.ts`
