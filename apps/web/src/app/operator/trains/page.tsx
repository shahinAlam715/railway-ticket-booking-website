import { Plus, TrainFront } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/dashboard/page-header';
import { ModulePlaceholder } from '@/components/dashboard/module-placeholder';

/** Operator trains module (design only). */
export default function OperatorTrainsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Trains"
        description="Manage the rolling stock in your fleet — coaches, classes and amenities."
        actions={
          <Button disabled>
            <Plus className="size-4" aria-hidden />
            Add train
          </Button>
        }
      />
      <ModulePlaceholder
        icon={TrainFront}
        title="Fleet management"
        description="Add trains, edit coach layouts and assign classes (AC-B, SNIGDHA, SHOVAN) — each owned by your operator account."
      />
    </div>
  );
}
