/**
 * Centralized error handling — the ONLY place that turns errors into HTTP
 * responses. Guarantees the uniform envelope:
 *   { error: { code, message, details?, requestId } }
 *
 * - AppError subclasses → their status/code
 * - ZodError            → 422 with field details
 * - JSON parse errors   → 400
 * - anything else       → 500 (message never leaked in production)
 */
import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { ErrorCode } from '@railway/contracts';
import { isProduction } from '../config/env';
import { AppError } from '../errors';
import { logger } from '../lib/logger';

interface ErrorEnvelope {
  error: {
    code: ErrorCode;
    message: string;
    details?: unknown;
    requestId?: string;
  };
}

/** pino-http types `req.id` as string | number; envelopes always carry a string. */
function requestId(req: { id?: unknown }): string | undefined {
  return req.id !== undefined ? String(req.id) : undefined;
}

/** 404 for unmatched routes (mounted after all routers). */
export const notFoundHandler: RequestHandler = (req, res) => {
  const envelope: ErrorEnvelope = {
    error: {
      code: ErrorCode.NOT_FOUND,
      message: `Route ${req.method} ${req.path} not found`,
      requestId: requestId(req),
    },
  };
  res.status(404).json(envelope);
};

/** Final error boundary (mounted last; must keep 4 params). */
export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  // Zod validation failure (thrown from validate middleware or services)
  if (err instanceof ZodError) {
    res.status(422).json({
      error: {
        code: ErrorCode.VALIDATION_ERROR,
        message: 'Validation failed',
        details: err.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
        requestId: requestId(req),
      },
    } satisfies ErrorEnvelope);
    return;
  }

  // Typed application errors
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        ...(err.details !== undefined ? { details: err.details } : {}),
        requestId: requestId(req),
      },
    } satisfies ErrorEnvelope);
    return;
  }

  // Malformed JSON body (body-parser SyntaxError)
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({
      error: {
        code: ErrorCode.BAD_REQUEST,
        message: 'Malformed JSON body',
        requestId: requestId(req),
      },
    } satisfies ErrorEnvelope);
    return;
  }

  // Unknown error → log with stack, never leak internals to the client
  logger.error({ err, requestId: requestId(req), path: req.path }, 'unhandled error');
  res.status(500).json({
    error: {
      code: ErrorCode.INTERNAL,
      message: isProduction ? 'Internal server error' : String(err.message ?? err),
      requestId: requestId(req),
    },
  } satisfies ErrorEnvelope);
};
