/**
 * Train schemas shared by API and web (admin train management, docs/04 §6.3).
 *
 * - `createTrainSchema` validates POST /trains (admin-only) — `.strict()` so
 *   unknown keys are rejected (docs/08 rule 2).
 * - `Train` is the response shape both sides speak; never hand-write a copy
 *   in apps/web.
 */
import { z } from 'zod';

export const TRAIN_TYPES = ['Intercity', 'Mail', 'Express'] as const;
export type TrainType = (typeof TRAIN_TYPES)[number];

export const TRAIN_STATUSES = ['Active', 'Cancelled'] as const;
export type TrainStatus = (typeof TRAIN_STATUSES)[number];

/** 24-hour HH:MM clock times (departure/arrival). */
const CLOCK_TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Input for POST /trains. */
export const createTrainSchema = z
  .object({
    trainName: z.string().trim().min(2).max(80),
    trainNumber: z.string().trim().min(1).max(12),
    trainType: z.enum(TRAIN_TYPES),
    from: z.string().trim().min(2).max(60),
    to: z.string().trim().min(2).max(60),
    departureTime: z.string().regex(CLOCK_TIME, 'Must be 24h HH:MM, e.g. 07:30'),
    arrivalTime: z.string().regex(CLOCK_TIME, 'Must be 24h HH:MM, e.g. 13:45'),
    totalSeats: z.number().int().min(1).max(10000),
    ticketPrice: z.number().int().min(1),
    /** Computed from departure/arrival when omitted (overnight rolls past midnight). */
    journeyDuration: z.string().trim().min(1).max(20).optional(),
    /** Defaults to totalSeats on create. */
    availableSeats: z.number().int().min(0).optional(),
    status: z.enum(TRAIN_STATUSES).optional(),
  })
  .strict();

export type CreateTrainInput = z.infer<typeof createTrainSchema>;

/**
 * Query for GET /trains/search (public passenger search, docs/04 §6.1).
 * Non-strict on purpose: query strings may carry harmless extra params.
 * `date` is accepted and echoed back today — real per-date availability
 * lands with the schedules phase.
 */
export const searchTrainsQuerySchema = z.object({
  from: z.string().trim().min(2).max(60).optional(),
  to: z.string().trim().min(2).max(60).optional(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD, e.g. 2026-12-08')
    .optional(),
});

export type SearchTrainsQuery = z.infer<typeof searchTrainsQuerySchema>;

/** Train document as returned by the API (create shape + server-managed fields). */
export type Train = CreateTrainInput & {
  _id: string;
  journeyDuration: string;
  availableSeats: number;
  status: TrainStatus;
};
