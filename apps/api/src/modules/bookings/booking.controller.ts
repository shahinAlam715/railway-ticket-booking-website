import type { Request, Response } from 'express';
import {
  createBookingSchema,
  type CreateBookingInput,
  type ListBookingsQuery,
} from '@railway/contracts';
import { UnauthenticatedError } from '../../errors';
import bookingService from './booking.service';

/**
 * POST /bookings — create a booking (docs/04 §4.1). Validates against the
 * shared contracts schema (a ZodError reaches the central error handler as a
 * 422 with per-field details); price and status are decided server-side.
 *
 * The session is attached (not required) so a signed-in passenger's booking is
 * linked to their account while guests can still book — `requireAuth` lands
 * with the payment flow.
 */
const controlCreateBooking = async (req: Request, res: Response) => {
  const parsed = createBookingSchema.safeParse(req.body);
  if (!parsed.success) throw parsed.error;

  const input: CreateBookingInput = parsed.data;
  const booking = await bookingService.createBooking(input, req.user?.id ?? null);
  res.status(201).json({ data: booking });
};

/**
 * GET /bookings — the signed-in passenger's own history (docs/04 §4.2).
 * `requireAuth` guarantees a session, so `req.user` is always present here;
 * the repo scopes the query to that userId regardless.
 */
const controlListBookings = async (req: Request, res: Response) => {
  const userId = req.user?.id;
  if (!userId) throw new UnauthenticatedError();

  const list = await bookingService.listBookings(userId, req.query as unknown as ListBookingsQuery);
  res.json({ data: list.items, meta: { page: list.page, limit: list.limit, total: list.total } });
};

export default {
  controlCreateBooking,
  controlListBookings,
};
