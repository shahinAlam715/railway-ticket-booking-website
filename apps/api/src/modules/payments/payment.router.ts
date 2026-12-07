import { Router } from 'express';
import paymentsControler from './payments.Controler';

export const paymentRoute = Router();

paymentRoute.get('/', paymentsControler.Controlpayments);
