# RailWay 🚆

Production-minded **railway ticket booking system** — seat-exact reservations, verified Stripe
payments, cancellations with refunds, and e-tickets.

> **Status:** Phase 0–1 complete (monorepo scaffold + API skeleton). See
> [docs/07-development-roadmap.md](./docs/07-development-roadmap.md) for the plan.

## Tech stack

| Layer     | Technology |
|-----------|------------|
| Frontend  | Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · shadcn/ui · TanStack Query |
| Backend   | Node.js · Express 5 · TypeScript (ESM, runs via `tsx`) · Zod |
| Database  | MongoDB (replica set — required for transactions, wired from Phase 5) |
| Auth / Pay| Better Auth (Phase 2) · Stripe, webhook-verified (Phase 6) |
| Tooling   | npm workspaces · ESLint 9 (flat config) · Prettier · concurrently |

## Repository layout

```
railway/
├── apps/
│   ├── api/          @railway/api   — Express REST API        → http://localhost:4000
│   └── web/          @railway/web   — Next.js web app         → http://localhost:3000
├── packages/
│   └── contracts/    @railway/contracts — shared Zod schemas + enums (the ONLY
│                     interface between api and web; ships raw TypeScript)
├── docs/             approved architecture & planning documents (source of truth)
└── AGENTS.md         agent/contributor working agreement for this repo
```

The browser only ever calls **same-origin `/api/*`**; Next.js rewrites proxy those requests to
the Express API (`apps/web/next.config.ts` → `API_URL`, default `http://localhost:4000`). This
keeps session cookies same-site and avoids credentialed-CORS complexity.

## Prerequisites

- **Node.js ≥ 20.9** (developed on Node 22)
- **npm ≥ 10** (workspaces)
- MongoDB **replica set** for Phase 5+ (`mongod --replSet rs0`; standalone mongod does *not*
  support transactions). Not needed for Phases 0–4.

## Getting started

```bash
npm install                     # install all workspaces
cp apps/api/.env.example  apps/api/.env       # adjust if needed (defaults work for dev)
cp apps/web/.env.example  apps/web/.env.local # adjust if needed (defaults work for dev)
npm run dev                     # start api (4000) + web (3000) together
```

Then open <http://localhost:3000>. Smoke-test the API at <http://localhost:4000/healthz>.

## Commands

| Command | What it does |
|---------|--------------|
| `npm run dev` | Run API + web concurrently (`dev:api` / `dev:web` for one) |
| `npm run typecheck` | `tsc --noEmit` in every workspace — **the reliable gate** |
| `npm run lint` | ESLint (flat config) in every workspace |
| `npm run format` / `format:check` | Prettier write / verify (note: `.prettierignore` excludes all `*.md`) |
| `npm run check` | `typecheck` → `lint` → `format:check` — run this before committing |
| `npm run build` | Real build only for web (`next build`); api/contracts builds are `tsc --noEmit` |
| `npm run start` | Production-ish start of both apps |

Target a single workspace: `npm run typecheck --workspace @railway/api`.

## Environment variables

All secrets live in env files (gitignored) — never in source. Templates: `apps/api/.env.example`,
`apps/web/.env.example`.

| App | Variable | Default | Notes |
|-----|----------|---------|-------|
| api | `PORT` | `4000` | API port |
| api | `LOG_LEVEL` | `info` | pino level |
| api | `CORS_ORIGINS` | `http://localhost:3000` | comma-separated allowlist |
| api | `TRUST_PROXY` | `false` | set `true` behind a reverse proxy |
| api | `MONGODB_URI` | *(unset)* | required from Phase 5; `/readyz` reports `unconfigured` until then |
| api | `STRIPE_*` | *(unset)* | placeholders until Phase 6 |
| web | `API_URL` | `http://localhost:4000` | server-side BFF rewrite target (never sent to the browser) |
| web | `NEXT_PUBLIC_API_URL` | `/api/v1` | browser-facing API base (same-origin proxy) |

Env parsing is centralized and fail-fast: `apps/api/src/config/env.ts` (Zod) — no `process.env`
anywhere else.

## Verification log (2026-12-01)

| Check | Result |
|-------|--------|
| `npm install` | 490 packages, 0 vulnerabilities |
| `npm run check` | ✅ typecheck + lint + format:check, all 3 workspaces |
| `GET :4000/healthz` | ✅ `{"status":"ok",...}` |
| `GET :4000/readyz` | ✅ `{"status":"ready","checks":{"mongo":"unconfigured"}}` (Phase 0 by design) |
| `GET :4000/api/v1` | ✅ API meta JSON |
| `GET :4000/api/v1/nope` | ✅ 404 uniform envelope `{error:{code,message,requestId}}` |
| `GET :3000/` | ✅ 200, home page renders |
| `GET :3000/docs` | ✅ 200, documentation index renders |
| `GET :3000/api/v1` (BFF proxy) | ✅ 200 — Next rewrite → Express verified end-to-end |
| `X-Request-Id` via proxy | ✅ header present, `RateLimit-*` exposed |
| `next build` | ✅ compiled, TypeScript passed, 4 static routes |
| shadcn/ui | ✅ initialized (Radix + Nova preset); 9 base components in `src/components/ui/` |

## Architecture & planning docs

Start at [docs/README.md](./docs/README.md):

1. [Requirements analysis](./docs/01-requirements-analysis.md)
2. [System architecture](./docs/02-system-architecture.md)
3. [Database design](./docs/03-database-design.md)
4. [API specification](./docs/04-api-specification.md)
5. [Booking & payment workflow](./docs/05-booking-payment-workflow.md)
6. [Security & concurrency](./docs/06-security-and-concurrency.md)
7. [Development roadmap](./docs/07-development-roadmap.md)
8. [Project structure](./docs/08-project-structure.md)

**Where docs and code diverge, trust the code** (docs describe the target state; see AGENTS.md).

## Contributing rules (short version)

1. `apps/web` ⇄ `apps/api` communicate **only** through `@railway/contracts`.
2. Routes stay thin; only services open Mongo transactions.
3. Read env vars only via `apps/api/src/config/env.ts`.
4. Run `npm run check` before every commit.
