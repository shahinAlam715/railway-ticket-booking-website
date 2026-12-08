/**
 * Booking service — the only place that opens transactions (docs/08 rule 4).
 *
 * Seat holding follows docs/05 §1: a single atomic counter update guarded by
 * `availableSeats >= seats` (prevents overselling), executed inside the same
 * transaction that inserts the booking, so a failed insert never leaks seats.
 *
 * v1 simplification vs docs/04 §4.1: no Idempotency-Key / expiry worker yet —
 * the payment gate and hold-expiry (Phase 5) land with Stripe; today a booking
 * is confirmed on creation and the fare is collected at the counter.
 */
import { randomBytes } from 'node:crypto';
import {
  BookingStatus,
  ErrorCode,
  PaymentStatus,
  TRAIN_CLASS_META,
  type Booking,
  type BookingList,
  type CreateBookingInput,
  type ListBookingsQuery,
} from '@railway/contracts';
import { withTransaction } from '../../config/db';
import { ConflictError, NotFoundError } from '../../errors';
import bookingRepo from './booking.repo';
import type { BookingDoc } from './booking.model';
import trainService from '../trains/train.server';

/** `RW-YYMMDD-####` — short enough to read out over the phone. */
function newBookingNumber(): string {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, '0');
  const day = `${String(now.getFullYear()).slice(-2)}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const suffix = String(randomBytes(2).readUInt16BE(0) % 10_000).padStart(4, '0');
  return `RW-${day}-${suffix}`;
}

/** Storage doc → API payload (Date → ISO string). */
function toBooking(doc: BookingDoc): Booking {
  return { ...doc, createdAt: doc.createdAt.toISOString() };
}

/**
 * Create a booking: hold seats + persist the passenger record atomically.
 * Throws 404 (unknown/cancelled train) or 409 INSUFFICIENT_SEATS.
 */
const createBooking = async (
  input: CreateBookingInput,
  userId: string | null,
): Promise<Booking> => {
  const classMeta = TRAIN_CLASS_META[input.classCode];

  const doc = await withTransaction(async (session) => {
    const train = await trainService.reserveSeats(input.trainId, input.seats, session);
    if (!train) {
      // Distinguish "no such train" from "not enough seats" for the client.
      const existing = await trainService.getTrainById(input.trainId, session);
      if (!existing) throw new NotFoundError('Train not found');
      throw new ConflictError(
        existing.status !== 'Active'
          ? 'This train has been cancelled'
          : `Only ${existing.availableSeats} seat(s) left on this train`,
        existing.status !== 'Active' ? ErrorCode.TRIP_CANCELLED : ErrorCode.INSUFFICIENT_SEATS,
      );
    }

    // Server-computed price — the client never sends money (docs/04 §4.1).
    const farePerSeat = Math.round(train.ticketPrice * classMeta.fareMultiplier);

    // Unique booking number: regenerate on the (unlikely) collision.
    let bookingNumber = newBookingNumber();
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const clash = await bookingRepo.findByBookingNumber(bookingNumber, session);
      if (!clash) break;
      bookingNumber = newBookingNumber();
    }

    return bookingRepo.insertBooking(
      {
        bookingNumber,
        status: BookingStatus.CONFIRMED,
        paymentStatus: PaymentStatus.UNPAID,
        userId,
        trainId: input.trainId,
        // Snapshot: later timetable edits never rewrite an existing ticket.
        train: {
          trainNumber: train.trainNumber,
          trainName: train.trainName,
          trainType: train.trainType,
          from: train.from,
          to: train.to,
          departureTime: train.departureTime,
          arrivalTime: train.arrivalTime,
          journeyDuration: train.journeyDuration,
        },
        journeyDate: input.journeyDate,
        seats: input.seats,
        classCode: input.classCode,
        seatPreference: input.seatPreference ?? 'ANY',
        passenger: input.passenger,
        ...(input.notes ? { notes: input.notes } : {}),
        farePerSeat,
        totalAmount: farePerSeat * input.seats,
        currency: 'BDT',
        createdAt: new Date(),
      },
      session,
    );
  });

  return toBooking(doc);
};

/**
 * A passenger's own booking history (docs/04 §4.2) — ownership is enforced by
 * the repo filter on `userId`, never by trusting anything the client sends.
 */
const listBookings = async (userId: string, query: ListBookingsQuery): Promise<BookingList> => {
  const { items, total } = await bookingRepo.findByUser(userId, query);
  return {
    items: items.map(toBooking),
    page: query.page,
    limit: query.limit,
    total,
  };
};

export default {
  createBooking,
  listBookings,
};
