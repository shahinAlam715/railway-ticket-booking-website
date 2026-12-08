import type { Metadata } from 'next';
import { TrainDetails } from '@/features/trains/train-details';

export const metadata: Metadata = {
  title: 'Train details',
  description: 'Timetable, travel classes and fares before you book.',
};

/**
 * `/trains/:id` — Next 16 gives `params` as a promise; this server component
 * awaits it and hands the id to the client details view (which fetches through
 * the BFF proxy like every other data view).
 */
export default async function TrainDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <TrainDetails trainId={id} />;
}
