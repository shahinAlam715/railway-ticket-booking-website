/**
 * Stable machine-readable error codes returned in the API error envelope:
 *   { error: { code, message, details?, requestId } }
 *
 * Codes are part of the public contract: clients switch on them, so they are
 * append-only — never rename or reuse a code.
 */
export const ErrorCode = {
  // 4xx — request
  BAD_REQUEST: 'BAD_REQUEST',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  UNAUTHENTICATED: 'UNAUTHENTICATED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  RATE_LIMITED: 'RATE_LIMITED',

  // 4xx — business conflicts
  SEAT_TAKEN: 'SEAT_TAKEN',
  INSUFFICIENT_SEATS: 'INSUFFICIENT_SEATS',
  STATE_CONFLICT: 'STATE_CONFLICT',
  IDEMPOTENCY_CONFLICT: 'IDEMPOTENCY_CONFLICT',
  TRIP_CANCELLED: 'TRIP_CANCELLED',

  // 5xx
  INTERNAL: 'INTERNAL',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
} as const;

export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];
