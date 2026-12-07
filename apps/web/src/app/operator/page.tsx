import { redirect } from 'next/navigation';

/** /operator → the operator dashboard. */
export default function OperatorIndex() {
  redirect('/operator/dashboard');
}
