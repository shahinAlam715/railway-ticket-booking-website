// /**
//  * Express application assembly — exported separately from index.ts so tests
//  * can build the app without binding a port.
//  *
//  * Middleware order (see docs/02-system-architecture.md):
//  *   request logging → security headers → CORS → rate limit → JSON body
//  *   → routers → 404 → centralized error handler
//  */
// import express from 'express';
// import helmet from 'helmet';
// import { API_PREFIX, JSON_BODY_LIMIT } from './config/constants';
// import { env } from './config/env';
// import { corsMiddleware } from './middleware/cors';
// import { errorHandler, notFoundHandler } from './middleware/error-handler';
// import { apiLimiter } from './middleware/rate-limit';
// import { requestLogger } from './middleware/request-id';
// import { healthRouter } from './routes/health';
// import { v1Router } from './routes/v1';

// export function createApp() {
//   const app = express();

//   // Behind a reverse proxy in production: trust the first hop for client IPs
//   // (rate limiting + audit logs depend on it).
//   app.set('trust proxy', env.TRUST_PROXY ? 1 : false);
//   app.disable('x-powered-by');

//   // ── Cross-cutting middleware ────────────────────────────────────────────
//   app.use(requestLogger);
//   app.use(helmet());
//   app.use(corsMiddleware);
//   app.use('/api', apiLimiter);
//   app.use(express.json({ limit: JSON_BODY_LIMIT }));

//   // ── Routes ──────────────────────────────────────────────────────────────
//   // Health probes are unversioned and intentionally outside /api rate limits.
//   app.use(healthRouter);

//   // Better Auth mounts at /api/auth/* in Phase 2 (before the versioned API).
//   // app.use('/api/auth', authHandler);

//   app.use(API_PREFIX, v1Router);

//   // ── Error boundary (must be last) ───────────────────────────────────────
//   app.use(notFoundHandler);
//   app.use(errorHandler);

//   return app;
// }

import express, { type Express, type Request, type Response } from 'express';
import { authHandler } from './lib/better-auth';
import { errorHandler, notFoundHandler } from './middleware/error-handler';
import router from './routes';

const app: Express = express();

// Better Auth owns /api/auth/* (sign-up, sign-in, get-session, admin plugin).
// Mounted before any body parser — toNodeHandler reads the raw request stream.
app.use('/api/auth', authHandler);

// JSON body parsing for the versioned API — must come after Better Auth so
// the raw stream reaches toNodeHandler untouched (docs/02 middleware order).
app.use(express.json({ limit: '1mb' }));

app.use('/api/v1', router);

app.get('/', (req: Request, res: Response) => {
  res.send('Allah!');
});

// 404 → uniform JSON envelope; error boundary must be last.
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
