import { Router } from 'express';
import { listBookingsQuerySchema } from '@railway/contracts';
import { authenticate } from '../../middleware/authenticate';
import { requireAuth } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import bookingController from './booking.controller';

export const bookingRouter = Router();

// Identity first: attaches req.user when a session cookie is present (guest
// bookings stay allowed — see the controller comment).
bookingRouter.post('/', authenticate, bookingController.controlCreateBooking);

// Own history only — requireAuth rejects guests, the query schema normalises
// status/page/limit, and the repo hard-scopes the filter to req.user.id.
bookingRouter.get(
  '/',
  authenticate,
  requireAuth,
  validate({ query: listBookingsQuerySchema }),
  bookingController.controlListBookings,
);
