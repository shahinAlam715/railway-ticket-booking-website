import { MapPin, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/dashboard/page-header';
import { ModulePlaceholder } from '@/components/dashboard/module-placeholder';

/** Admin stations module (design only). */
export default function AdminStationsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Stations"
        description="Master list of stations: codes, cities, platforms and contact points."
        actions={
          <Button disabled>
            <Plus className="size-4" aria-hidden />
            Add station
          </Button>
        }
      />
      <ModulePlaceholder
        icon={MapPin}
        title="Station registry"
        description="Create and edit stations (code, name, city, platform count) — every route and search result references this registry."
      />
    </div>
  );
}
