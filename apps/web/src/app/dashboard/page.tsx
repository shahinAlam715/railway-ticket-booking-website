import Link from 'next/link';
import { ArrowRight, CalendarClock, CreditCard, MapPin, Ticket, TrainFront } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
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
import { CurrentUser } from '@/components/dashboard/current-user';

/** Mock rows — real booking data arrives with the booking API phase. */
const recentBookings = [
  {
    number: 'RW-2026-001283',
    route: 'Dhaka → Chittagong',
    date: '12 Dec 2026',
    seats: 2,
    status: 'CONFIRMED',
    fare: '৳950',
  },
  {
    number: 'RW-2026-001199',
    route: 'Dhaka → Sylhet',
    date: '05 Dec 2026',
    seats: 1,
    status: 'CANCELLED',
    fare: '৳620',
  },
  {
    number: 'RW-2026-001104',
    route: 'Chittagong → Dhaka',
    date: '28 Nov 2026',
    seats: 3,
    status: 'CONFIRMED',
    fare: '৳1,410',
  },
  {
    number: 'RW-2026-001052',
    route: 'Dhaka → Rajshahi',
    date: '19 Nov 2026',
    seats: 1,
    status: 'CONFIRMED',
    fare: '৳480',
  },
];

/** Passenger console home — greeting + KPIs + recent bookings (mock data). */
export default function PassengerDashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title={
          <span className="flex items-center gap-2">
            Welcome back, <CurrentUser fallback="Traveller" />
          </span>
        }
        description="Your bookings, tickets and travel wallet — all in one place."
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/#routes">
                <TrainFront className="size-4" aria-hidden />
                Book a trip
              </Link>
            </Button>
            <Button asChild>
              <Link href="/dashboard/bookings">
                My bookings
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
          </>
        }
      />

      {/* KPI row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Ticket}
          label="Upcoming trips"
          value="2"
          hint="Next: Dhaka → Chittagong, 12 Dec"
          tone="sky"
          delay={0}
        />
        <StatCard
          icon={CalendarClock}
          label="Completed trips"
          value="7"
          hint="Since Sep 2026"
          tone="indigo"
          delay={60}
        />
        <StatCard
          icon={CreditCard}
          label="Total spent"
          value="৳8,240"
          hint="Across 12 bookings"
          tone="emerald"
          delay={120}
        />
        <StatCard
          icon={MapPin}
          label="Favourite route"
          value="CTG"
          hint="Dhaka → Chittagong · 5 times"
          tone="amber"
          delay={180}
        />
      </div>

      {/* Recent bookings */}
      <Card>
        <CardHeader className="flex-row items-start justify-between gap-2 space-y-0">
          <div>
            <CardTitle>Recent bookings</CardTitle>
            <CardDescription>Your last four reservations</CardDescription>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link href="/dashboard/bookings">
              View all
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Booking</TableHead>
                <TableHead className="hidden sm:table-cell">Route</TableHead>
                <TableHead className="hidden md:table-cell">Travel date</TableHead>
                <TableHead className="hidden md:table-cell">Seats</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Fare</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentBookings.map((booking) => (
                <TableRow key={booking.number}>
                  <TableCell className="font-medium">{booking.number}</TableCell>
                  <TableCell className="hidden sm:table-cell">{booking.route}</TableCell>
                  <TableCell className="hidden md:table-cell">{booking.date}</TableCell>
                  <TableCell className="hidden md:table-cell">{booking.seats}</TableCell>
                  <TableCell>
                    <StatusBadge status={booking.status} />
                  </TableCell>
                  <TableCell className="text-right font-medium">{booking.fare}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Quick actions */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/#routes"
          className="group rounded-xl border bg-card p-5 text-card-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
        >
          <span className="flex size-10 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
            <TrainFront className="size-5" aria-hidden />
          </span>
          <p className="mt-3 text-sm font-semibold">Plan a new journey</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Search trains between 600+ stations
          </p>
          <Badge
            variant="outline"
            className="mt-3 border-transparent bg-sky-500/10 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300"
          >
            Search trains
          </Badge>
        </Link>
        <Link
          href="/dashboard/tickets"
          className="group rounded-xl border bg-card p-5 text-card-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
        >
          <span className="flex size-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Ticket className="size-5" aria-hidden />
          </span>
          <p className="mt-3 text-sm font-semibold">Open your e-tickets</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Show or print tickets for upcoming trips
          </p>
          <Badge
            variant="outline"
            className="mt-3 border-transparent bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300"
          >
            2 upcoming
          </Badge>
        </Link>
        <Link
          href="/dashboard/profile"
          className="group rounded-xl border bg-card p-5 text-card-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
        >
          <span className="flex size-10 items-center justify-center rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400">
            <CreditCard className="size-5" aria-hidden />
          </span>
          <p className="mt-3 text-sm font-semibold">Manage your profile</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Personal details, password and preferences
          </p>
          <Badge
            variant="outline"
            className="mt-3 border-transparent bg-violet-500/10 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300"
          >
            Profile
          </Badge>
        </Link>
      </div>
    </div>
  );
}
