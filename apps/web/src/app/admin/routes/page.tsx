import { Plus, Route } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/dashboard/page-header';
import { ModulePlaceholder } from '@/components/dashboard/module-placeholder';

/** Admin routes module (design only). */
export default function AdminRoutesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Routes"
        description="Station-to-station links with distances, stop order and base fares."
        actions={
          <Button disabled>
            <Plus className="size-4" aria-hidden />
            Add route
          </Button>
        }
      />
      <ModulePlaceholder
        icon={Route}
        title="Route builder"
        description="Define ordered station sequences, distances and fare rules per class — schedules and trip pricing build on top of these."
      />
    </div>
  );
}
