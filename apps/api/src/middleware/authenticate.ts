/**
 * Authentication middleware — session resolution from Better Auth.
 *
 * TODO(Phase 2): mount Better Auth's toNodeHandler at /api/auth/* and resolve
 * the session cookie into `req.user` here. Until then this is an identity-free
 * pass-through so the middleware chain shape is stable from day one.
 */
import type { RequestHandler } from 'express';

export const authenticate: RequestHandler = (_req, _res, next) => {
  next();
};
