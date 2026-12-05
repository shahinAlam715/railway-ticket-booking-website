/**
 * CORS — explicit origin allowlist from env (never "*" with credentials).
 * In production the Next.js BFF proxies /api/* same-origin, so CORS mainly
 * serves local development and non-browser clients.
 */
import cors from 'cors';
import { corsOrigins, isProduction } from '../config/env';

export const corsMiddleware = cors({
  origin(origin, callback) {
    // No Origin header → non-browser client (curl, server-to-server): allow.
    if (!origin) {
      callback(null, true);
      return;
    }
    if (corsOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    // Unknown origin: respond without CORS headers (browser blocks it).
    // In production log loudly — it signals a misconfiguration.
    if (isProduction) {
      // eslint-disable-next-line no-console -- logged before logger bootstrap in middleware
      console.warn(`[cors] blocked origin: ${origin}`);
    }
    callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key', 'X-Request-Id'],
  exposedHeaders: ['X-Request-Id', 'RateLimit-Limit', 'RateLimit-Remaining', 'Retry-After'],
  maxAge: 600,
});
