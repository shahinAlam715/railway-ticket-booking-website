// /**
//  * Server entrypoint: config → app → listen → graceful shutdown.
//  */
// import { createApp } from './app';
// import { SHUTDOWN_TIMEOUT_MS } from './config/constants';
// import { env } from './config/env';
// import { closeDb } from './lib/db';
// import { logger } from './lib/logger';

// const app = createApp();

// const server = app.listen(env.PORT, () => {
//   logger.info(
//     { port: env.PORT, nodeEnv: env.NODE_ENV, url: `http://localhost:${env.PORT}` },
//     'RailWay API listening',
//   );
// });

// let shuttingDown = false;
// async function shutdown(signal: string): Promise<void> {
//   if (shuttingDown) return;
//   shuttingDown = true;
//   logger.info({ signal }, 'graceful shutdown started');

//   server.close(async () => {
//     await closeDb();
//     logger.info('shutdown complete');
//     process.exit(0);
//   });

//   // Force-exit if in-flight requests hang.
//   setTimeout(() => {
//     logger.error('shutdown timed out, forcing exit');
//     process.exit(1);
//   }, SHUTDOWN_TIMEOUT_MS).unref();
// }

// process.on('SIGINT', () => void shutdown('SIGINT'));
// process.on('SIGTERM', () => void shutdown('SIGTERM'));
// process.on('unhandledRejection', (reason) => {
//   logger.error({ reason }, 'unhandled promise rejection');
// });
// process.on('uncaughtException', (err) => {
//   logger.fatal({ err }, 'uncaught exception — exiting');
//   process.exit(1);
// });

import app from './app';
import { connectToMongoDB } from './config/db';

app.listen(4000, () => {
  connectToMongoDB();
});
