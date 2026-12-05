/**
 * Role-based authorization middleware (RBAC).
 *
 * TODO(Phase 2): implement requireRole(...) against `req.user.role` and add
 * ownership guards (requireOwnership) for operator-scoped resources.
 * The authorization matrix lives in docs/06-security-and-concurrency.md §3.
 *
 * NOTE: role checks in middleware are only the outer gate — services must ALSO
 * verify resource ownership (defense in depth against IDOR).
 */
import type { RequestHandler } from 'express';
import { ForbiddenError } from '../errors';

/** Placeholder guard: rejects nothing yet (auth lands in Phase 2). */
export function requireRole(..._roles: string[]): RequestHandler {
  return (_req, _res, next) => {
    next(new ForbiddenError('Authorization is not configured yet (Phase 2)'));
  };
}
