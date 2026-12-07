import { BarChart3 } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/page-header';
import { ModulePlaceholder } from '@/components/dashboard/module-placeholder';

/** Operator reports module (design only). */
export default function OperatorReportsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Occupancy, revenue and punctuality insights for your fleet."
      />
      <ModulePlaceholder
        icon={BarChart3}
        title="Analytics & exports"
        description="Weekly occupancy heatmaps, revenue per route and on-time performance — with CSV/PDF exports for your finance team."
      />
    </div>
  );
}
