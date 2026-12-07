import { paymentCollection, type TPayment } from './payment.model';

const loadPayments = async (): Promise<TPayment[]> => {
  const cusor = paymentCollection.find();
  const result = await cusor.toArray();
  return result;
};
export default {
  loadPayments,
};
