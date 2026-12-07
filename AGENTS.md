# AGENTS.md

## What this repo is

npm-workspaces monorepo for **RailWay**, a railway ticket booking system. Phase 0–1 scaffold plus
an in-progress (rough) trains/payments/availability slice.

- `apps/api` — `@railway/api`: Express 5 + TS (ESM), runs via `tsx`, port **4000**
- `apps/web` — `@railway/web`: Next.js 16 App Router, React 19, Tailwind 4, port **3000**
- `packages/contracts` — `@railway/contracts`: shared Zod schemas + enums, **the only interface
  between api and web**

## Current state of the API — half-restored scaffold (Dec 2026)

The Phase-0 scaffold was gutted in commit `43dc991` and is being restored piecemeal. **Live code
path today:**

```
src/index.ts        → app.listen(4000) + connectToMongoDB()   (hardcoded port, no graceful shutdown)
src/app.ts          → express() → /api/auth (Better Auth) → /api/v1 router → GET / → 404 + error handlers
src/routes/index.ts → mounts: /availliblity, /trains, /payments, userRouter (/me)
src/modules/{trains,payments,availlabity,users}/
```

State of the old scaffold — check each file, don't assume:

- **`config/env.ts` is LIVE again** (restored Dec 2026, extended with `BETTER_AUTH_SECRET`/
  `BETTER_AUTH_URL`). Its old importers (`lib/db.ts`, `lib/logger.ts`, `middleware/cors.ts`,
  `middleware/error-handler.ts`) compile again — `error-handler` and `logger` are mounted/live.
- **Still commented out (dead)**: `config/constants.ts`, `routes/health.ts`, `routes/v1.ts`, the
  old `index.ts`/`app.ts` blocks, and `middleware/{cors,rate-limit,request-id}.ts`,
  `lib/{db,ids,stripe}.ts`. So: **no `/healthz`, no CORS, no rate limiting, no request-id**, and
  `apiLimiter` does not protect `/api/auth` (Better Auth has its own rate limiting).
- **`config/db.ts` breaks the env rule on purpose**: it reads `process.env.MONGODB_USER`/
  `MONGODB_PASS` directly and hardcodes the Atlas host + db name `train-seba`. Both vars are now
  documented in `.env.example`. Don't copy this pattern for new code — route new env reads through
  `config/env.ts`.
- **Existing module files violate the naming conventions** below (`train.Controler.ts` [sic],
  `train.server.ts`, `payment.router.ts`, dir `availlabity` [sic] mounted at `/availliblity`).
  Follow the actual files when adding to these modules; apply the conventions to new modules.

## Commands (root)

- `npm run dev` — api + web concurrently (`dev:api`, `dev:web` to run one)
- `npm run check` — **typecheck → lint → format:check**; the full gate, **green as of Dec 2026**
  (lint has 2 pre-existing `no-console` warnings in `config/db.ts` — warnings, not errors).
- `npm run typecheck` — `tsc --noEmit` in all workspaces; fastest reliable signal on its own.
- `npm run format` / `format:check` — Prettier. `.prettierignore` excludes **all `*.md`**, plus
  generated `next-env.d.ts`, `*.tsbuildinfo`, `package-lock.json`.
- Target one workspace: `npm run typecheck --workspace @railway/api`

**There is no test runner.** No `test` script, no vitest/jest installed; `tests/` dirs are empty
`.gitkeep` placeholders. `docs/07`/`docs/08` describe vitest/supertest/playwright as the plan —
don't invent a test command or install a framework without being asked.

**`npm run build` emits nothing useful**: api and contracts `build` are `tsc --noEmit`; only web's
`next build` is a real build. Runtime is `tsx src/index.ts`.

**Generated files flip `format:check` red.** `next dev` / `next build` regenerate
`apps/web/next-env.d.ts`. It's excluded in `.prettierignore` — keep it that way; if a new
generated file starts failing format checks, ignore it rather than reformatting it.

## Cross-package rules (from docs/08, enforced in review)

1. `apps/web` never imports from `apps/api` (or vice versa) — only via `@railway/contracts`.
2. `packages/contracts` ships **raw TypeScript** (`main: ./src/index.ts`) — no build step. Next
   compiles it via `transpilePackages` (configured in `next.config.ts`); api consumes it
   directly. Schemas for mutations are `.strict()`; API validates, web infers types — never
   duplicate hand-written types.
3. Env vars are read **only** in `apps/api/src/config/env.ts` (Zod, fail-fast `process.exit(1)`).
   It does `import 'dotenv/config'`. The live `config/db.ts` is the one documented exception
   (reads `MONGODB_USER`/`MONGODB_PASS` directly) — don't add more `process.env` reads elsewhere.
4. Routes stay thin (parse → service → shape); only services open Mongo transactions
   (`withTransaction`); repos accept an optional `ClientSession`. Cross-module calls go through
   the target module's service, never its repo.
5. Naming: kebab-case files; API suffixes `*.routes.ts` / `*.service.ts` / `*.repo.ts`;
   React components PascalCase, hooks `useXxx.ts`.

## Authentication (Phase 2) — landed Dec 2026, smoke-tested

**API** (`apps/api`):
- `src/lib/better-auth.ts` — `betterAuth()` with `mongodbAdapter(db)` over the **existing
  `config/db.ts` connection** (no MongoClient passed → adapter runs non-transactionally, works on
  Atlas) + `admin` plugin (`defaultRole: 'passenger'`, `adminRoles: ['admin']`).
- Mounted in `src/app.ts` as `app.use('/api/auth', authHandler)` — **before any body parser**
  (`toNodeHandler` reads the raw stream). Better Auth owns the `user`/`session`/`account`/
  `verification` collections; never write them by hand.
- `middleware/authenticate.ts` resolves the cookie into `req.user` / `req.session` (types in
  `src/types/express.d.ts`). Guards: `requireAuth`, `requireRole(...roles)` in `authorize.ts`
  (throw `AppError`s → JSON envelope via the mounted `error-handler`).
- `GET /api/v1/me` lives in `src/modules/users/user.routes.ts`, mounted at the **v1 root**
  (not `/users`) from `routes/index.ts`.
- **Role escalation is blocked server-side**: the admin plugin's `role` field is `input: false`,
  so a sign-up payload containing `"role":"admin"` is rejected with `FIELD_NOT_ALLOWED`
  (docs/06 risk S6). Don't "fix" this by accepting a client-supplied role.

**Web** (`apps/web`):
- `src/lib/auth.ts` — `createAuthClient({ basePath: '/api/auth', plugins: [adminClient()] })`;
  `adminClient()` mirrors the server plugin so `user.role` is typed for role-gated UI.
- `src/features/auth/use-session.ts` — `useSession()` → `{ user, isAuthenticated, isLoading,
  signOut }` (wraps `authClient.useSession()`; it handles cookie cache/focus refresh — don't add a
  parallel react-query session fetch).
- Pages: `src/app/(auth)/sign-in/page.tsx`, `(auth)/sign-up/page.tsx` (client components).
  `SiteHeader` is session-aware; `Toaster` (sonner) is mounted in `app/providers.tsx`.

**Env** (`apps/api/.env`, see `.env.example`): `BETTER_AUTH_SECRET` (generated and set — without
it every API restart invalidates all sessions) and `BETTER_AUTH_URL=http://localhost:3000` (the
browser-facing origin **through the Next proxy**, not `:4000` — changing it changes cookie and
redirect origins; leave it unset only if you drop the proxy).

**Verified working** (Dec 2026): sign-up → sign-in → session → `/api/v1/me`, both direct on
`:4000` and through the Next proxy on `:3000`; unauthenticated `/me` → 401 envelope. A demo
account exists in Atlas: `agent-test@example.com` / `TestPass123!` (delete it if unwanted).

## shadcn/ui

- Configured via `apps/web/components.json` (style `radix-nova`, Tailwind v4 CSS-variable theme
  in `src/app/globals.css`) — **no `tailwind.config.ts`, no manual token editing**.
- Installed: badge, button, card, dialog, input, label, separator, skeleton, table, alert, avatar,
  checkbox, dropdown-menu, field, pagination, radio-group, select, sonner, switch, tabs, tooltip.
- Add more with `npx shadcn add <name>` **from `apps/web`**; it interactively prompts to overwrite
  existing files — pipe answers: `yes n | npx shadcn add <name>` (keeps your files).
- The registry has **no `form` component** in this version — it's `field` (plain, no
  react-hook-form dependency).
- `tooltip` requires a `TooltipProvider` wrapper before use (not mounted yet).

## Wiring that's easy to miss

- **BFF proxy** (still active): the browser only calls same-origin `/api/*`; Next rewrites to
  `API_URL` (default `http://localhost:4000`) — see `apps/web/next.config.ts`. `apiFetch` in
  `apps/web/src/lib/api-client.ts` resolves relative paths to `/api/v1...`, sends
  `credentials: 'include'`, and normalizes the `{ error: { code, message, requestId } }` envelope.
- New api module routers mount in `src/routes/index.ts` (not the commented-out `routes/v1.ts`).
- Env files: `apps/api/.env` and `apps/web/.env.local` exist locally (gitignored); templates are
  `.env.example` in each app. `NEXT_PUBLIC_API_URL=/api/v1` keeps the browser on the proxy.
- **MongoDB transactions need a replica set** (`--replSet rs0`); the live code instead points at
  an Atlas cluster via `MONGODB_USER`/`MONGODB_PASS`.

## docs/ is the design source of truth — but it's a plan

`docs/01..08` specify requirements, architecture, DB, API surface, workflows, security, roadmap,
and folder layout. Where docs and code diverge, **trust the code**: docs describe the target state
and mention `turbo.json`, vitest, Stripe/better-auth/pdfkit, health endpoints, and module trees
that don't exist as described yet.
Read `docs/04` (API spec), `docs/05` (booking/payment state machines), and `docs/06`
(concurrency) before touching booking, payment, or seat-allocation logic.

Also: `apps/web/AGENTS.md` is generated and re-added by `next dev` — its block says to commit it
with your work rather than delete it. It carries Next 16 rules (this version differs from older
Next.js; see `node_modules/next/dist/docs/`).
