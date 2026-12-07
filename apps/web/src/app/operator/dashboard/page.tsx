import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  CalendarClock,
  CircleAlert,
  Route as RouteIcon,
  Ticket,
  TrainFront,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { PageHeader } from '@/components/dashboard/page-header';
import { StatCard } from '@/components/dashboard/stat-card';
import { StatusBadge } from '@/components/dashboard/status-badge';

/** Mock trips — replaced by the trip API in a later phase. */
const todayTrips = [
  {
    train: 'Subarna Express (701)',
    route: 'Dhaka → Chittagong',
    depart: '07:15',
    occupancy: '92%',
    status: 'DEPARTED',
  },
  {
    train: 'Upaban Express (739)',
    route: 'Dhaka → Sylhet',
    depart: '20:30',
    occupancy: '76%',
    status: 'scheduled',
  },
  {
    train: 'Sonar Bangla Express (787)',
    route: 'Dhaka → Cox’s Bazar',
    depart: '22:45',
    occupancy: '58%',
    status: 'scheduled',
  },
  {
    train: 'Silkcity Express (753)',
    route: 'Dhaka → Rajshahi',
    depart: '14:45',
    occupancy: '84%',
    status: 'boarding',
  },
];

/** Operator console home — fleet KPIs + today's departures (mock data). */
export default function OperatorDashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Operator dashboard"
        description="Fleet status, today's departures and occupancy at a glance."
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/operator/reports">
                Reports
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
            <Button asChild>
              <Link href="/operator/schedules">
                <CalendarClock className="size-4" aria-hidden />
                New schedule
              </Link>
            </Button>
          </>
        }
      />

      {/* KPI row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={TrainFront}
          label="Active trains"
          value="14"
          hint="2 in maintenance"
          tone="indigo"
          delay={0}
        />
        <StatCard
          icon={RouteIcon}
          label="Trips today"
          value="9"
          hint="4 departed · 5 upcoming"
          tone="sky"
          delay={60}
        />
        <StatCard
          icon={Users}
          label="Avg occupancy"
          value="78%"
          hint="+6% vs last week"
          tone="emerald"
          delay={120}
        />
        <StatCard
          icon={CircleAlert}
          label="Open issues"
          value="2"
          hint="Both delay-related"
          tone="amber"
          delay={180}
        />
      </div>

      {/* Today's trips */}
      <Card>
        <CardHeader className="flex-row items-start justify-between gap-2 space-y-0">
          <div>
            <CardTitle>Today&apos;s departures</CardTitle>
            <CardDescription>Trip status across your network</CardDescription>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link href="/operator/trips">
              All trips
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Train</TableHead>
                <TableHead className="hidden sm:table-cell">Route</TableHead>
                <TableHead className="hidden md:table-cell">Departure</TableHead>
                <TableHead className="hidden md:table-cell">Occupancy</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {todayTrips.map((trip) => (
                <TableRow key={trip.train}>
                  <TableCell className="font-medium">{trip.train}</TableCell>
                  <TableCell className="hidden sm:table-cell">{trip.route}</TableCell>
                  <TableCell className="hidden md:table-cell">{trip.depart}</TableCell>
                  <TableCell className="hidden md:table-cell">{trip.occupancy}</TableCell>
                  <TableCell>
                    <StatusBadge status={trip.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Secondary widgets */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Activity className="size-4 text-muted-foreground" aria-hidden />
              Weekly performance
            </CardTitle>
            <CardDescription>Bookings per day this week</CardDescription>
          </CardHeader>
          <CardContent>
            {/* Design-only bar chart */}
            <div className="flex h-32 items-end gap-2" aria-hidden>
              {[
                { day: 'Mon', pct: 55 },
                { day: 'Tue', pct: 68 },
                { day: 'Wed', pct: 47 },
                { day: 'Thu', pct: 82 },
                { day: 'Fri', pct: 95 },
                { day: 'Sat', pct: 74 },
                { day: 'Sun', pct: 61 },
              ].map((bar) => (
                <div key={bar.day} className="flex flex-1 flex-col items-center gap-1.5">
                  <div
                    className="w-full rounded-t-md bg-gradient-to-t from-indigo-500 to-sky-400"
                    style={{ height: `${bar.pct}%` }}
                  />
                  <span className="text-[10px] text-muted-foreground">{bar.day}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Friday is your busiest day — 95% of seats sold.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Ticket className="size-4 text-muted-foreground" aria-hidden />
              Recent bookings
            </CardTitle>
            <CardDescription>Latest reservations on your trains</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { id: 'RW-2026-001283', train: 'Subarna Express', seats: 2 },
              { id: 'RW-2026-001279', train: 'Upaban Express', seats: 1 },
              { id: 'RW-2026-001274', train: 'Silkcity Express', seats: 4 },
              { id: 'RW-2026-001268', train: 'Sonar Bangla Express', seats: 2 },
            ].map((booking) => (
              <div key={booking.id} className="flex items-center gap-3 text-sm">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                  <Ticket className="size-4" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{booking.id}</p>
                  <p className="truncate text-xs text-muted-foreground">{booking.train}</p>
                </div>
                <span className="text-xs text-muted-foreground">{booking.seats} seat(s)</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
