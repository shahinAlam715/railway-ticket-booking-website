import { CalendarClock, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/dashboard/page-header';
import { ModulePlaceholder } from '@/components/dashboard/module-placeholder';

/** Admin schedules module (design only). */
export default function AdminSchedulesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Schedules"
        description="All timetable patterns across operators — approve, adjust or pause."
        actions={
          <Button disabled>
            <Plus className="size-4" aria-hidden />
            New schedule
          </Button>
        }
      />
      <ModulePlaceholder
        icon={CalendarClock}
        title="Network timetable"
        description="Review every operator's schedules, override exceptional dates (holidays, strikes) and keep the published timetable accurate."
      />
    </div>
  );
}
