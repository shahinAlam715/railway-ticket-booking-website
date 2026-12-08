import type { Metadata } from 'next';
import { BookingForm } from '@/features/bookings/booking-form';

export const metadata: Metadata = {
  title: 'Confirm booking',
  description: 'Passenger details and fare summary before confirming your train booking.',
};

/**
 * `/bookings/new?train=&date=&class=` — the train data handed over from the
 * details page arrives here as search params (promise in Next 16) and prefills
 * the form. Missing params degrade to a "start from search" state.
 */
export default async function NewBookingPage({
  searchParams,
}: {
  searchParams: Promise<{ train?: string; date?: string; class?: string }>;
}) {
  const { train, date, class: cls } = await searchParams;
  return <BookingForm trainId={train ?? ''} initialDate={date} initialClass={cls} />;
}
