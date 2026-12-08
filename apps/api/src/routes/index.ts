import { Router } from 'express';
import { availlabilityrouter } from '../modules/availlabity/availlabity.route';
import { trainrouter } from '../modules/trains/train.routes';
import { bookingRouter } from '../modules/bookings/booking.routes';
import { paymentRoute } from '../modules/payments/payment.router';
import { userRouter } from '../modules/users/user.routes';

const router = Router();

router.use('/availliblity', availlabilityrouter);
router.use('/trains', trainrouter);
router.use('/bookings', bookingRouter);
router.use('/payments', paymentRoute);
// App-level identity routes: GET /me (mounted at the v1 root, not /users)
router.use(userRouter);

export default router;
