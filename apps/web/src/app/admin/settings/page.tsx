import { Settings } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/page-header';
import { ModulePlaceholder } from '@/components/dashboard/module-placeholder';

/** Admin settings module (design only). */
export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Platform-wide configuration: booking windows, fares and feature flags."
      />
      <ModulePlaceholder
        icon={Settings}
        title="Platform configuration"
        description="Booking window days, cancellation policy, payment provider keys and maintenance mode — every value here affects the whole system."
      />
    </div>
  );
}
