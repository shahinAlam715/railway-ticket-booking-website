/**
 * Booking persistence — the only place that talks to the `bookings` collection.
 * Every write takes an optional `ClientSession`: the booking service opens the
 * transaction (docs/08 rule 4), the repo just rides along on it.
 */
import type { ClientSession } from 'mongodb';
import type { BookingStatus } from '@railway/contracts';
import { bookingCollection, type BookingDoc, type NewBooking } from './booking.model';

/** Insert a booking and return it with the generated `_id`. */
const insertBooking = async (doc: NewBooking, session?: ClientSession): Promise<BookingDoc> => {
  // `_id is deliberately absent: the driver generates the ObjectId.
  const result = await bookingCollection.insertOne(doc as BookingDoc, { session });
  return { ...doc, _id: String(result.insertedId) };
};

/** Look up a booking by its human-readable number (uniqueness guard). */
const findByBookingNumber = async (
  bookingNumber: string,
  session?: ClientSession,
): Promise<BookingDoc | null> => {
  return bookingCollection.findOne({ bookingNumber }, { session });
};

/**
 * One passenger's bookings, newest first, paginated.
 *
 * IDOR guard at the repository level (docs/04 §4.2): the filter always carries
 * the caller's `userId`, so another user's rows can never leak even if a
 * caller forgets a check upstream.
 */
const findByUser = async (
  userId: string,
  opts: { status?: BookingStatus; page: number; limit: number },
): Promise<{ items: BookingDoc[]; total: number }> => {
  const filter = {
    userId,
    ...(opts.status ? { status: opts.status } : {}),
  };

  const [items, total] = await Promise.all([
    bookingCollection
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((opts.page - 1) * opts.limit)
      .limit(opts.limit)
      .toArray(),
    bookingCollection.countDocuments(filter),
  ]);

  return { items, total };
};

export default {
  insertBooking,
  findByBookingNumber,
  findByUser,
};
