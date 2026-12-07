import { db } from '../../config/db';

export type TPayment = {
  _id: string;
  booking: string;
  user: string;
  train: string;
  transactionId: string;
  amount: number;
  currency: 'BDT';
  paymentMethod: 'SSLCommerz' | 'Stripe' | 'Bkash';
  paymentStatus: 'Pending' | 'Paid' | 'Failed' | 'Refunded';
  paymentDate?: Date;
};

export const paymentCollection = db.collection<TPayment>('payments');
