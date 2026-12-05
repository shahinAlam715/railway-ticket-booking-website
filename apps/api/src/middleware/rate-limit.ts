/**
 * Rate limiting — bucketed per IP with a uniform 429 error envelope.
 * Stricter per-route buckets (auth, booking) are composed in later phases.
 */
import { rateLimit, type RateLimitRequestHandler } from 'express-rate-limit';
import type { Request, Response } from 'express';
import { ErrorCode } from '@railway/contracts';

interface LimiterOptions {
  windowMs: number;
  limit: number;
  /** Key generator override (e.g., per-user buckets for booking endpoints). */
  keyGenerator?: (req: Request, res: Response) => string | Promise<string>;
}

export function createLimiter({
  windowMs,
  limit,
  keyGenerator,
}: LimiterOptions): RateLimitRequestHandler {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    ...(keyGenerator ? { keyGenerator } : {}),
    handler: (req, res) => {
      res.setHeader('Retry-After', String(Math.ceil(windowMs / 1000)));
      res.status(429).json({
        error: {
          code: ErrorCode.RATE_LIMITED,
          message: 'Too many requests, please try again later',
          requestId: req.id,
        },
      });
    },
  });
}

/** General API limiter (300 req/min/IP — see docs/04-api-specification.md §10). */
export const apiLimiter = createLimiter({ windowMs: 60_000, limit: 300 });
