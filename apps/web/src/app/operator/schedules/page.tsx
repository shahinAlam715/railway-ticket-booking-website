import { CalendarClock, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/dashboard/page-header';
import { ModulePlaceholder } from '@/components/dashboard/module-placeholder';

/** Operator schedules module (design only). */
export default function OperatorSchedulesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Schedules"
        description="Recurring timetable patterns: departure days, routes and fare rules."
        actions={
          <Button disabled>
            <Plus className="size-4" aria-hidden />
            New schedule
          </Button>
        }
      />
      <ModulePlaceholder
        icon={CalendarClock}
        title="Timetable builder"
        description="Create weekly schedules per train and route, set seat classes and fares — schedules generate the trips that passengers book."
      />
    </div>
  );
}
