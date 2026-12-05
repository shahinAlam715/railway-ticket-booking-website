/**
 * Structured JSON logger (pino) with redaction of sensitive fields.
 * Every log line correlates with a request via `requestId`.
 */
import pino from 'pino';
import { env } from '../config/env';

export const logger = pino({
  level: env.LOG_LEVEL,
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'res.headers["set-cookie"]',
      'password',
      'body.password',
      'body.idProof',
    ],
    censor: '[REDACTED]',
  },
  base: { service: 'railway-api', env: env.NODE_ENV },
  timestamp: pino.stdTimeFunctions.isoTime,
});

export type Logger = typeof logger;
