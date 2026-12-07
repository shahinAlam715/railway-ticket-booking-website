import { Ticket } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/page-header';
import { ModulePlaceholder } from '@/components/dashboard/module-placeholder';

/** Admin bookings module (design only). */
export default function AdminBookingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Bookings"
        description="Network-wide booking lookup, refunds and dispute handling."
      />
      <ModulePlaceholder
        icon={Ticket}
        title="Booking oversight"
        description="Search any booking by number or passenger, trigger refunds per the payment state machine (docs/05) and resolve payment disputes."
      />
    </div>
  );
}
