// /**
//  * Versioned API router — module routers mount here as phases land:
//  *
//  *   v1Router.use('/stations', stationRoutes)    // Phase 3
//  *   v1Router.use('/trips', tripRoutes)          // Phase 4
//  *   v1Router.use('/bookings', bookingRoutes)    // Phase 5
//  *   ...
//  *
//  * Cross-cutting: authentication is attached before this router in app.ts.
//  */
// import { Router } from 'express';
// import { API_VERSION } from '@railway/contracts';

// export const v1Router = Router();

// // API meta — lets clients (and smoke tests) discover the running version.
// v1Router.get('/', (_req, res) => {
//   res.json({
//     data: {
//       name: 'RailWay API',
//       version: API_VERSION,
//       status: 'skeleton',
//       docs: 'https://github.com/your-org/railway/tree/main/docs',
//     },
//   });
// });
