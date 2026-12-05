# AGENTS.md

## What this repo is

npm-workspaces monorepo for **RailWay**, a railway ticket booking system. Early scaffold stage:
skeleton apps + shared contracts; web has shadcn/ui primitives and layout chrome, most API domain
modules are still `.gitkeep` placeholders.

- `apps/api` — `@railway/api`: Express 5 + TS (ESM), runs via `tsx`, port **4000**
- `apps/web` — `@railway/web`: Next.js 16 App Router, React 19, Tailwind 4, port **3000**
- `packages/contracts` — `@railway/contracts`: shared Zod schemas + enums, **the only interface
  between api and web**

## Commands (root)

- `npm run dev` — api + web concurrently (`dev:api`, `dev:web` to run one)
- `npm run check` — **typecheck → lint → format:check**; the full gate, all green as of Dec 2026.
- `npm run typecheck` — `tsc --noEmit` in all workspaces; fastest reliable signal on its own.
- `npm run format` / `format:check` — Prettier. Note `.prettierignore` excludes **all `*.md`**,
  plus generated `next-env.d.ts` and `*.tsbuildinfo`.
- Target one workspace: `npm run typecheck --workspace @railway/api`

**There is no test runner.** No `test` script, no vitest/jest installed; `tests/` dirs are empty
`.gitkeep` placeholders. `docs/08` and `docs/07` describe vitest/supertest/playwright as the plan —
don't invent a test command or install a framework without being asked.

**`npm run build` emits nothing useful**: api and contracts `build` are `tsc --noEmit`; only web's
`next build` is a real build. Runtime is `tsx src/index.ts`.

**Generated files flip `format:check` red.** `next dev` / `next build` regenerate
`apps/web/next-env.d.ts` (and `next-env.d.ts` says "should not be edited"). It's excluded in
`.prettierignore` — keep it that way; if a new generated file starts failing format checks, ignore
it rather than reformatting it.

## Cross-package rules (from docs/08, enforced in review)

1. `apps/web` never imports from `apps/api` (or vice versa) — only via `@railway/contracts`.
2. `packages/contracts` ships **raw TypeScript** (`main: ./src/index.ts`) — no build step. Next
   compiles it via `transpilePackages` (already configured in `next.config.ts`); api consumes it
   directly. Schemas for mutations are `.strict()`; API validates, web infers types — never
   duplicate hand-written types.
3. Env vars are read **only** in `apps/api/src/config/env.ts` (Zod, fail-fast `process.exit(1)`).
   It does `import 'dotenv/config'`, so `.env` is loaded from `apps/api`. No `process.env` elsewhere.
4. Routes stay thin (parse → service → shape); only services open Mongo transactions
   (`withTransaction`); repos accept an optional `ClientSession`. Cross-module calls go through the
   target module's service, never its repo.
5. Naming: kebab-case files; API suffixes `*.routes.ts` / `*.service.ts` / `*.repo.ts`;
   React components PascalCase, hooks `useXxx.ts`.

## Wiring that's easy to miss

- **BFF proxy**: the browser only calls same-origin `/api/*`; Next rewrites to
  `API_URL` (default `http://localhost:4000`) — see `apps/web/next.config.ts`. `apiFetch` in
  `apps/web/src/lib/api-client.ts` resolves relative paths to `/api/v1...`, sends
  `credentials: 'include'`, and normalizes the `{ error: { code, message, requestId } }` envelope.
- API routes mount under `/api/v1` (`src/routes/v1.ts`); health probes are unversioned
  (`src/routes/health.ts`) and outside rate limits. New module routers mount in `v1.ts`.
- Env files: `apps/api/.env` and `apps/web/.env.local` exist locally (gitignored); templates are
  `.env.example` in each app. `NEXT_PUBLIC_API_URL=/api/v1` keeps the browser on the proxy.
- **MongoDB needs a replica set** (`--replSet rs0`) — transactions don't work on standalone
  `mongod`. `MONGODB_URI` is optional until booking phases; Stripe env vars are placeholders until
  payments.

## docs/ is the design source of truth — but it's a plan

`docs/01..08` specify requirements, architecture, DB, API surface, workflows, security, roadmap,
and folder layout. Where docs and code diverge, **trust the code**: docs mention `turbo.json`,
vitest, Stripe/better-auth/pdfkit, and full module trees that don't exist yet (ESLint flat configs
`eslint.config.mjs` now do exist in all three workspaces).
Read `docs/04` (API spec), `docs/05` (booking/payment state machines), and `docs/06`
(concurrency) before touching booking, payment, or seat-allocation logic.

Also: `apps/web/AGENTS.md` is generated and re-added by `next dev` — don't delete it, it carries
Next 16 rules (this version differs from older Next.js; see `node_modules/next/dist/docs/`).
