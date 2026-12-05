/**
 * Typed application errors mapped to HTTP status codes by the error handler.
 * Business modules throw these; routes never build error responses by hand.
 */
import { ErrorCode } from '@railway/contracts';

export class AppError extends Error {
  readonly statusCode: number;
  readonly code: ErrorCode;
  readonly details?: unknown;

  constructor(statusCode: number, code: ErrorCode, message: string, details?: unknown) {
    super(message);
    this.name = new.target.name;
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/** 422 — Zod validation failed (details = field issues). */
export class ValidationError extends AppError {
  constructor(message = 'Validation failed', details?: unknown) {
    super(422, ErrorCode.VALIDATION_ERROR, message, details);
  }
}

/** 401 — no/invalid session. */
export class UnauthenticatedError extends AppError {
  constructor(message = 'Authentication required') {
    super(401, ErrorCode.UNAUTHENTICATED, message);
  }
}

/** 403 — wrong role or not the resource owner. */
export class ForbiddenError extends AppError {
  constructor(message = 'You do not have permission to perform this action') {
    super(403, ErrorCode.FORBIDDEN, message);
  }
}

/** 404 — resource does not exist (or is hidden from this caller). */
export class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(404, ErrorCode.NOT_FOUND, message);
  }
}

/** 409 — state conflict (seat taken, invalid transition, idempotency clash...). */
export class ConflictError extends AppError {
  constructor(message: string, code: ErrorCode = ErrorCode.STATE_CONFLICT, details?: unknown) {
    super(409, code, message, details);
  }
}

/** 503 — dependency unavailable (e.g., database down). */
export class ServiceUnavailableError extends AppError {
  constructor(message = 'Service temporarily unavailable') {
    super(503, ErrorCode.SERVICE_UNAVAILABLE, message);
  }
}
