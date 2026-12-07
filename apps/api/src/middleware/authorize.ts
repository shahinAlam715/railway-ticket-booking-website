/**
 * Authorization middleware (RBAC) — the outer gate only. Services must ALSO
 * verify resource ownership on every read/write (defense in depth against
 * IDOR); the authorization matrix lives in docs/06-security-and-concurrency.md §3.
 */
import type { RequestHandler } from 'express';
import { ForbiddenError, UnauthenticatedError } from '../errors';

/** 401 unless a session was resolved by `authenticate`. */
export const requireAuth: RequestHandler = (req, _res, next) => {
  if (!req.user) return next(new UnauthenticatedError());
  next();
};

/** 401 without a session, 403 when the role isn't allowed. */
export function requireRole(...roles: string[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) return next(new UnauthenticatedError());
    const role = req.user.role;
    if (!role || !roles.includes(role)) {
      return next(new ForbiddenError(`Requires role: ${roles.join(' or ')}`));
    }
    next();
  };
}
