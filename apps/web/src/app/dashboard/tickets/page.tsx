import Link from 'next/link';
import { ArrowRight, MapPin, Printer, QrCode, Ticket } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/dashboard/page-header';
import { StatusBadge } from '@/components/dashboard/status-badge';

/** Mock tickets — the ticket API lands with the booking phase. */
const upcomingTickets = [
  {
    ticket: 'TK-8842-11903',
    booking: 'RW-2026-001283',
    train: 'Subarna Express (701)',
    route: 'Dhaka → Chittagong',
    depart: '12 Dec · 07:15',
    arrive: '12 Dec · 13:45',
    coach: 'AC-B · Seat 12, 13',
    status: 'CONFIRMED',
  },
  {
    ticket: 'TK-8842-10455',
    booking: 'RW-2026-001104',
    train: 'Subarna Express (702)',
    route: 'Chittagong → Dhaka',
    depart: '28 Nov · 17:00',
    arrive: '28 Nov · 23:30',
    coach: 'SNIGDHA · Seat 7',
    status: 'CONFIRMED',
  },
];

const pastTickets = [
  { ticket: 'TK-8841-90210', route: 'Dhaka → Rajshahi', date: '19 Nov 2026', status: 'COMPLETED' },
  {
    ticket: 'TK-8840-77123',
    route: 'Dhaka → Cox’s Bazar',
    date: '02 Nov 2026',
    status: 'CANCELLED',
  },
  { ticket: 'TK-8839-65008', route: 'Dhaka → Sylhet', date: '21 Oct 2026', status: 'COMPLETED' },
];

/** Passenger e-tickets: upcoming ticket cards + past ticket list. */
export default function PassengerTicketsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="My tickets"
        description="E-tickets for upcoming journeys — show the QR at the gate or print a copy."
        actions={
          <Button asChild variant="outline">
            <Link href="/dashboard/bookings">
              Booking history
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </Button>
        }
      />

      {/* Upcoming e-tickets */}
      <div className="grid gap-4 lg:grid-cols-2">
        {upcomingTickets.map((t) => (
          <Card key={t.ticket} className="overflow-hidden">
            <div className="flex items-stretch">
              {/* Ticket body */}
              <div className="flex-1 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      {t.train}
                    </p>
                    <p className="mt-1 text-lg font-bold tracking-tight">{t.route}</p>
                  </div>
                  <StatusBadge status={t.status} />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Depart</p>
                    <p className="font-medium">{t.depart}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Arrive</p>
                    <p className="font-medium">{t.arrive}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Coach · Seats</p>
                    <p className="font-medium">{t.coach}</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-dashed pt-4">
                  <Badge variant="outline" className="font-mono text-[11px]">
                    {t.ticket}
                  </Badge>
                  <Badge variant="outline" className="font-mono text-[11px]">
                    {t.booking}
                  </Badge>
                  <div className="ml-auto flex gap-1">
                    <Button asChild variant="ghost" size="sm">
                      <Link href="/dashboard/tickets">
                        <QrCode className="size-4" aria-hidden />
                        View QR
                      </Link>
                    </Button>
                    <Button variant="ghost" size="sm" disabled>
                      <Printer className="size-4" aria-hidden />
                      Print
                    </Button>
                  </div>
                </div>
              </div>

              {/* Perforated stub with QR */}
              <div className="hidden w-32 shrink-0 flex-col items-center justify-center gap-2 border-l border-dashed bg-muted/40 p-4 sm:flex">
                <span className="flex size-20 items-center justify-center rounded-lg border bg-background">
                  <QrCode className="size-14 text-foreground/70" aria-hidden />
                </span>
                <p className="text-center text-[10px] leading-tight text-muted-foreground">
                  Scan at gate
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Past tickets */}
      <Card>
        <CardHeader>
          <CardTitle>Past tickets</CardTitle>
          <CardDescription>Completed and cancelled journeys</CardDescription>
        </CardHeader>
        <CardContent className="divide-y">
          {pastTickets.map((t) => (
            <div key={t.ticket} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <Ticket className="size-4" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{t.route}</p>
                <p className="text-xs text-muted-foreground">
                  {t.date} · {t.ticket}
                </p>
              </div>
              <StatusBadge status={t.status} />
            </div>
          ))}
        </CardContent>
      </Card>

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <MapPin className="size-3.5" aria-hidden />
        Tickets are verified at the platform gate — keep the QR code ready on your phone.
      </p>
    </div>
  );
}
