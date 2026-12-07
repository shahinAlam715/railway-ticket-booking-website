import { Router } from 'express';
import { UnauthenticatedError } from '../../errors';
import { authenticate } from '../../middleware/authenticate';
import { requireAuth } from '../../middleware/authorize';

export const userRouter = Router();

/**
 * GET /me — the caller's own session profile (docs/04: `{ id, name, email,
 * role, isActive }`). `isActive` maps to the admin plugin's `banned` flag
 * (a banned user is soft-disabled).
 */
userRouter.get('/me', authenticate, requireAuth, (req, res, next) => {
  const user = req.user;
  if (!user) return next(new UnauthenticatedError());

  res.json({
    data: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role ?? 'passenger',
      isActive: !user.banned,
    },
  });
});
