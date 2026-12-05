/**
 * Request ID + HTTP access logging via pino-http.
 * Every request gets a UUID (`req.id`), echoed as `X-Request-Id` and attached
 * to every log line for the request's lifetime.
 */
import { randomUUID } from 'node:crypto';
import type { RequestHandler } from 'express';
import pinoHttp from 'pino-http';
import { logger } from '../lib/logger';

export const requestLogger: RequestHandler = pinoHttp({
  logger,
  genReqId: (req, res) => {
    const id = randomUUID();
    res.setHeader('X-Request-Id', id);
    return id;
  },
  // Log level by status: 5xx → error, 4xx → warn, else info.
  customLogLevel: (_req, res, err) => {
    if (err || res.statusCode >= 500) return 'error';
    if (res.statusCode >= 400) return 'warn';
    return 'info';
  },
  // Never log full bodies (PII, payment data) — metadata only.
  serializers: {
    req(req) {
      return { id: req.id, method: req.method, url: req.url };
    },
  },
});
