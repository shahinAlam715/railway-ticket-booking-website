// /**
//  * Liveness + readiness probes.
//  *  GET /healthz → process is alive (no dependencies checked)
//  *  GET /readyz  → can serve traffic (config valid, DB reachable when configured)
//  */
// import { Router } from 'express';
// import { env } from '../config/env';
// import { isDbConfigured, pingDb } from '../lib/db';

// export const healthRouter = Router();

// healthRouter.get('/healthz', (_req, res) => {
//   res.status(200).json({
//     status: 'ok',
//     service: 'railway-api',
//     env: env.NODE_ENV,
//     uptimeSeconds: Math.round(process.uptime()),
//     timestamp: new Date().toISOString(),
//   });
// });

// healthRouter.get('/readyz', async (_req, res, next) => {
//   try {
//     let mongo: 'ok' | 'error' | 'unconfigured';
//     if (!isDbConfigured()) {
//       mongo = 'unconfigured';
//     } else {
//       try {
//         mongo = (await pingDb()) ? 'ok' : 'error';
//       } catch {
//         mongo = 'error';
//       }
//     }

//     const ready = mongo !== 'error';
//     res.status(ready ? 200 : 503).json({
//       status: ready ? 'ready' : 'degraded',
//       checks: {
//         mongo,
//         note:
//           mongo === 'unconfigured'
//             ? 'MONGODB_URI not set — database required from Phase 5'
//             : undefined,
//       },
//       timestamp: new Date().toISOString(),
//     });
//   } catch (err) {
//     next(err);
//   }
// });
