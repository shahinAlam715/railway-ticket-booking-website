import Link from 'next/link';
import { Download, Eye, Plus, Ticket } from 'lucide-react';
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
import { StatusBadge } from '@/components/dashboard/status-badge';

/** Mock bookings — replaced by the booking API in a later phase. */
const bookings = [
  {
    number: 'RW-2026-001283',
    route: 'Dhaka → Chittagong',
    train: 'Subarna Express (701)',
    date: '12 Dec 2026',
    seats: 2,
    status: 'CONFIRMED',
    fare: '৳950',
    payment: 'PAID',
  },
  {
    number: 'RW-2026-001199',
    route: 'Dhaka → Sylhet',
    train: 'Upaban Express (739)',
    date: '05 Dec 2026',
    seats: 1,
    status: 'CANCELLED',
    fare: '৳620',
    payment: 'REFUNDED',
  },
  {
    number: 'RW-2026-001104',
    route: 'Chittagong → Dhaka',
    train: 'Subarna Express (702)',
    date: '28 Nov 2026',
    seats: 3,
    status: 'CONFIRMED',
    fare: '৳1,410',
    payment: 'PAID',
  },
  {
    number: 'RW-2026-001052',
    route: 'Dhaka → Rajshahi',
    train: 'Silkcity Express (753)',
    date: '19 Nov 2026',
    seats: 1,
    status: 'CONFIRMED',
    fare: '৳480',
    payment: 'PAID',
  },
  {
    number: 'RW-2026-000987',
    route: 'Dhaka → Cox’s Bazar',
    train: 'Sonar Bangla Express (787)',
    date: '02 Nov 2026',
    seats: 4,
    status: 'EXPIRED',
    fare: '৳2,600',
    payment: 'FAILED',
  },
];

/** Passenger booking history (design only — rows are mock data). */
export default function PassengerBookingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="My bookings"
        description="Every reservation you have made, past and upcoming."
        actions={
          <Button asChild>
            <Link href="/#routes">
              <Plus className="size-4" aria-hidden />
              New booking
            </Link>
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Booking history</CardTitle>
          <CardDescription>
            5 bookings · filters and search arrive with the API phase
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Booking</TableHead>
                <TableHead className="hidden sm:table-cell">Route</TableHead>
                <TableHead className="hidden lg:table-cell">Train</TableHead>
                <TableHead className="hidden md:table-cell">Date</TableHead>
                <TableHead className="hidden md:table-cell">Seats</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden sm:table-cell">Payment</TableHead>
                <TableHead className="text-right">Fare</TableHead>
                <TableHead className="w-24 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookings.map((booking) => (
                <TableRow key={booking.number}>
                  <TableCell className="font-medium">{booking.number}</TableCell>
                  <TableCell className="hidden sm:table-cell">{booking.route}</TableCell>
                  <TableCell className="hidden lg:table-cell">{booking.train}</TableCell>
                  <TableCell className="hidden md:table-cell">{booking.date}</TableCell>
                  <TableCell className="hidden md:table-cell">{booking.seats}</TableCell>
                  <TableCell>
                    <StatusBadge status={booking.status} />
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <StatusBadge status={booking.payment} />
                  </TableCell>
                  <TableCell className="text-right font-medium">{booking.fare}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      asChild
                      variant="ghost"
                      size="icon"
                      aria-label={`View ${booking.number}`}
                    >
                      <Link href="/dashboard/bookings">
                        <Eye className="size-4" aria-hidden />
                      </Link>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Download invoice ${booking.number}`}
                      disabled
                    >
                      <Download className="size-4" aria-hidden />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <Ticket className="size-3.5" aria-hidden />
        Need help with a booking? Call 163 or visit any RailWay counter with your booking number.
      </p>
    </div>
  );
}
