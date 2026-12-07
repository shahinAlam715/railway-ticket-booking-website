/**
 * Authentication middleware — resolves the Better Auth session cookie into
 * `req.user` / `req.session` (see types/express.d.ts).
 *
 * Always passes: it attaches identity but never rejects. Route-level guards
 * (`requireAuth`, `requireRole` in authorize.ts) decide what happens when the
 * session is missing.
 */
import type { RequestHandler } from 'express';
import { fromNodeHeaders } from 'better-auth/node';
import { auth } from '../lib/better-auth';

export const authenticate: RequestHandler = async (req, _res, next) => {
  try {
    const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
    req.user = session?.user ?? null;
    req.session = session?.session ?? null;
    next();
  } catch (err) {
    next(err);
  }
};
