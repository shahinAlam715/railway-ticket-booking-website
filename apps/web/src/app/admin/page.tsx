import { redirect } from 'next/navigation';

/** /admin → the admin dashboard. */
export default function AdminIndex() {
  redirect('/admin/dashboard');
}
