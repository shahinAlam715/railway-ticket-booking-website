import { Route } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/page-header';
import { ModulePlaceholder } from '@/components/dashboard/module-placeholder';

/** Operator trips module (design only). */
export default function OperatorTripsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Trips"
        description="Upcoming and live departures generated from your schedules."
      />
      <ModulePlaceholder
        icon={Route}
        title="Live trip control"
        description="Track each trip's state (scheduled → boarding → departed → completed), publish delays and handle disruptions from one board."
      />
    </div>
  );
}
