/**
 * Express Request augmentation — session identity attached by the
 * `authenticate` middleware (src/middleware/authenticate.ts).
 */
import type { Session } from '../lib/better-auth';

declare global {
  namespace Express {
    interface Request {
      /** Better Auth session user, or null when unauthenticated. */
      user: Session['user'] | null;
      /** Better Auth session record (expiresAt, ip, userAgent...). */
      session: Session['session'] | null;
    }
  }
}

export {};
