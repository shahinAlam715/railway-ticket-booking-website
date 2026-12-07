/**
 * Better Auth instance — the session/auth provider for the API (Phase 2).
 *
 * - MongoDB adapter over the shared `db` (config/db.ts). No MongoClient is
 *   passed, so the adapter runs non-transactionally (works on Atlas and on a
 *   standalone mongod alike).
 * - `admin` plugin adds `role` / `banned` to the user document; `defaultRole`
 *   is `passenger` and the role field is `input: false`, so public sign-up can
 *   never self-assign a role (docs/06 risk S6). Roles change only via the
 *   admin plugin endpoints (themselves guarded) or a dedicated admin route.
 * - Auth collections (user/session/account/verification) are owned by Better
 *   Auth — never write them by hand.
 *
 * Mounted at /api/auth/* in app.ts via toNodeHandler.
 */
import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { toNodeHandler } from 'better-auth/node';
import { admin } from 'better-auth/plugins';
import { env } from '../config/env';
import { db } from '../config/db';

export const auth = betterAuth({
  database: mongodbAdapter(db),
  // Optional: falls back to better-auth's own env reads / request-derived
  // origin (correct behind the Next BFF proxy, which forwards the browser
  // Host header).
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  emailAndPassword: { enabled: true },
  plugins: [admin({ defaultRole: 'passenger', adminRoles: ['admin'] })],
});

/** Express handler for /api/auth/* — mounted before any body parser. */
export const authHandler = toNodeHandler(auth);

/** Session shape inferred from the instance (includes plugin fields). */
export type Session = typeof auth.$Infer.Session;
