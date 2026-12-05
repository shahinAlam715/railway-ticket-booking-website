/**
 * Shared API constants used by both applications.
 * Domain schemas (stations, trips, bookings, ...) are added per roadmap phase.
 */

/** REST API version prefix served by @railway/api. */
export const API_VERSION = 'v1';

/** API mount path (the Next.js BFF proxies this prefix to Express). */
export const API_BASE_PATH = `/api/${API_VERSION}`;

/** Default/maximum pagination values for list endpoints. */
export const PAGINATION = {
  defaultLimit: 20,
  maxLimit: 100,
} as const;

/** Money is always integer minor units (cents) + ISO-4217 currency code. */
export type Money = {
  amount: number;
  currency: string;
};
