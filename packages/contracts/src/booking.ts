/**
 * Booking schemas shared by API and web (passenger booking flow, docs/04 §4).
 *
 * - `createBookingSchema` validates POST /bookings — `.strict()` so unknown
 *   keys are rejected (docs/08 rule 2).
 * - `Booking` is the response shape both sides speak; never hand-write a copy
 *   in apps/web.
 * - Fare maths lives here (`TRAIN_CLASS_META`) so the API can compute the
 *   price server-side while the UI previews exactly the same number.
 */
import { z } from 'zod';
import { BookingStatus } from './enums';
import type { PaymentStatus } from './enums';

/** Travel classes offered on intercity trains. */
export const TRAIN_CLASSES = ['SHOVAN_CHAIR', 'SNIGDHA', 'AC_BIRTH', 'BUSINESS'] as const;
export type TrainClass = (typeof TRAIN_CLASSES)[number];

/** Display name + fare multiplier over the train's base ticket price. */
export const TRAIN_CLASS_META: Record<
  TrainClass,
  { label: string; fareMultiplier: number; perks: readonly string[] }
> = {
  SHOVAN_CHAIR: {
    label: 'Shovon Chair',
    fareMultiplier: 1,
    perks: ['Reclining seat', 'Fan & reading light', 'Standard legroom'],
  },
  SNIGDHA: {
    label: 'Snigdha',
    fareMultiplier: 1.35,
    perks: ['Wide reclining seat', 'Sheets & pillow', 'Quieter coach'],
  },
  AC_BIRTH: {
    label: 'AC Birth',
    fareMultiplier: 1.9,
    perks: ['Air conditioned', 'Bed berth', 'Hot meals on request'],
  },
  BUSINESS: {
    label: 'Business Class',
    fareMultiplier: 2.4,
    perks: ['1+2 seating', 'Welcome drink', 'Coach attendant'],
  },
};

export const SEAT_PREFERENCES = ['WINDOW', 'AISLE', 'ANY'] as const;
export type SeatPreference = (typeof SEAT_PREFERENCES)[number];

export const GENDERS = ['male', 'female', 'other'] as const;
export type Gender = (typeof GENDERS)[number];

/** Journey dates and BD mobile numbers. */
const JOURNEY_DATE = /^\d{4}-\d{2}-\d{2}$/;
const BD_MOBILE = /^(?:\+?880|0)1[3-9]\d{8}$/;
const OBJECT_ID = /^[0-9a-fA-F]{24}$/;

/** Input for POST /bookings (docs/04 §4.1, simplified for the v1 UI flow). */
export const createBookingSchema = z
  .object({
    /** Mongo ObjectId of the train (validated as an ObjectId, not any string). */
    trainId: z.string().regex(OBJECT_ID, 'Invalid train id'),
    journeyDate: z.string().regex(JOURNEY_DATE, 'Must be YYYY-MM-DD, e.g. 2026-12-08'),
    seats: z.number().int().min(1).max(6),
    classCode: z.enum(TRAIN_CLASSES),
    seatPreference: z.enum(SEAT_PREFERENCES).optional(),
    passenger: z
      .object({
        fullName: z.string().trim().min(2).max(80),
        phone: z.string().trim().regex(BD_MOBILE, 'Enter a valid BD mobile, e.g. 01712345678'),
        /** National ID / passport — required to board (e-ticket verification). */
        nid: z.string().trim().min(4).max(24),
        email: z.email('Enter a valid email address').optional(),
        gender: z.enum(GENDERS).optional(),
      })
      .strict(),
    notes: z.string().trim().max(300).optional(),
  })
  .strict();

export type CreateBookingInput = z.infer<typeof createBookingSchema>;

/**
 * Query for GET /bookings — the passenger's own history (docs/04 §4.2).
 * Non-strict like the train search: query strings may carry extra params.
 */
export const listBookingsQuerySchema = z.object({
  status: z.enum(BookingStatus).optional(),
  /** 1-based page; defaults to the first page. */
  page: z.coerce.number().int().min(1).default(1),
  /** Page size, capped at 50 to keep responses bounded. */
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export type ListBookingsQuery = z.infer<typeof listBookingsQuerySchema>;

/** Paginated `GET /bookings` response (`data` carries the envelope). */
export interface BookingList {
  items: Booking[];
  page: number;
  limit: number;
  total: number;
}

/** Input for GET /trains/:id. */
export const trainIdParamSchema = z.object({
  id: z.string().regex(OBJECT_ID, 'Invalid train id'),
});

/** Booking as returned by the API (create shape + server-managed fields). */
export type Booking = {
  _id: string;
  /** Human-readable reference, e.g. `RW-261208-4821`. */
  bookingNumber: string;
  status: BookingStatus;
  /** Counter payment in v1 — the online payment gate lands with Phase 5. */
  paymentStatus: PaymentStatus;
  /** Better Auth user id, or null for guest bookings. */
  userId: string | null;
  trainId: string;
  /** Snapshot of the train at booking time — later timetable edits never
   *  rewrite an existing ticket. */
  train: {
    trainNumber: string;
    trainName: string;
    trainType: string;
    from: string;
    to: string;
    departureTime: string;
    arrivalTime: string;
    journeyDuration: string;
  };
  journeyDate: string;
  seats: number;
  classCode: TrainClass;
  seatPreference: SeatPreference;
  passenger: {
    fullName: string;
    phone: string;
    nid: string;
    email?: string;
    gender?: Gender;
  };
  notes?: string;
  /** Server-computed: base fare × class multiplier (rounded to whole ৳). */
  farePerSeat: number;
  totalAmount: number;
  currency: 'BDT';
  /** ISO timestamp. */
  createdAt: string;
};
