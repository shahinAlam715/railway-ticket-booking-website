'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, Plus, RefreshCw, Ticket, TriangleAlert } from 'lucide-react';
import { TRAIN_CLASS_META, type BookingStatus } from '@railway/contracts';
import { ApiError } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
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
import { formatShortDate, formatTaka } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { useMyBookings } from '@/features/bookings/use-bookings';

/** Status chips offered above the table (null = everything). */
const FILTERS: { label: string; status: BookingStatus | undefined }[] = [
  { label: 'All', status: undefined },
  { label: 'Confirmed', status: 'CONFIRMED' },
  { label: 'Pending', status: 'PENDING' },
  { label: 'Cancelled', status: 'CANCELLED' },
];

const PAGE_SIZE = 10;

function RowsSkeleton() {
  return (
    <>
      {Array.from({ length: 4 }, (_, index) => (
        <TableRow key={index}>
          <TableCell>
            <Skeleton className="h-4 w-28" />
          </TableCell>
          <TableCell className="hidden sm:table-cell">
            <Skeleton className="h-4 w-36" />
          </TableCell>
          <TableCell className="hidden lg:table-cell">
            <Skeleton className="h-4 w-32" />
          </TableCell>
          <TableCell className="hidden md:table-cell">
            <Skeleton className="h-4 w-20" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-5 w-16 rounded-full" />
          </TableCell>
          <TableCell className="text-right">
            <Skeleton className="ml-auto h-4 w-16" />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}

/**
 * Passenger booking history — live data from GET /api/v1/bookings, scoped to
 * the signed-in user by the API. Replaces the earlier mock table.
 */
export default function PassengerBookingsPage() {
  const [status, setStatus] = useState<BookingStatus | undefined>(undefined);
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, error, refetch, isFetching } = useMyBookings({
    status,
    page,
    limit: PAGE_SIZE,
  });

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);

  function pickStatus(next: BookingStatus | undefined) {
    setStatus(next);
    setPage(1);
  }

  const unauthenticated = isError && error instanceof ApiError && error.status === 401;

  return (
    <div className="space-y-6">
      <PageHeader
        title="My bookings"
        description="Every reservation you have made, past and upcoming."
        actions={
          <Button asChild>
            <Link href="/#search">
              <Plus className="size-4" aria-hidden />
              New booking
            </Link>
          </Button>
        }
      />

      {/* Status filter */}
      <div
        role="group"
        aria-label="Filter bookings by status"
        className="flex flex-wrap gap-1.5 rounded-lg border bg-muted/40 p-1.5"
      >
        {FILTERS.map((filter) => {
          const active = filter.status === status;
          return (
            <button
              key={filter.label}
              type="button"
              aria-pressed={active}
              onClick={() => pickStatus(filter.status)}
              className={cn(
                'rounded-md px-3 py-1.5 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                active
                  ? 'bg-background font-medium shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Booking history</CardTitle>
          <CardDescription>
            {isLoading
              ? 'Loading your bookings…'
              : `${total} booking${total === 1 ? '' : 's'}${status ? ` · ${status.toLowerCase()}` : ''}`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {unauthenticated ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <TriangleAlert className="size-6 text-amber-600" aria-hidden />
              <p className="text-sm font-medium">Your session has expired</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                Sign in again to see the bookings you made with this account.
              </p>
              <Button asChild className="mt-1">
                <Link href="/sign-in">Sign in</Link>
              </Button>
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <TriangleAlert className="size-6 text-rose-600" aria-hidden />
              <p className="text-sm font-medium">We couldn&apos;t load your bookings</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                {error instanceof Error ? error.message : 'Please try again in a moment.'}
              </p>
              <Button variant="outline" className="mt-1" onClick={() => void refetch()}>
                <RefreshCw className="size-4" aria-hidden />
                Try again
              </Button>
            </div>
          ) : isLoading ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Booking</TableHead>
                  <TableHead className="hidden sm:table-cell">Route</TableHead>
                  <TableHead className="hidden lg:table-cell">Train</TableHead>
                  <TableHead className="hidden md:table-cell">Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Fare</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <RowsSkeleton />
              </TableBody>
            </Table>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <span
                aria-hidden
                className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
              >
                <Ticket className="size-5" />
              </span>
              <p className="text-sm font-medium">
                {status ? `No ${status.toLowerCase()} bookings` : 'No bookings yet'}
              </p>
              <p className="max-w-sm text-sm text-muted-foreground">
                {status
                  ? 'Try another filter, or book a new trip to see it here.'
                  : 'Search a route, pick a train and confirm — your tickets will show up here.'}
              </p>
              <Button asChild className="mt-1">
                <Link href="/#search">
                  <Plus className="size-4" aria-hidden />
                  Book a trip
                </Link>
              </Button>
            </div>
          ) : (
            <div className={cn('transition-opacity', isFetching && 'opacity-60')}>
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
                    <TableHead className="w-14 text-right">View</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((booking) => (
                    <TableRow key={booking._id}>
                      <TableCell className="font-mono text-xs font-medium sm:text-sm">
                        {booking.bookingNumber}
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        {booking.train.from} → {booking.train.to}
                      </TableCell>
                      <TableCell className="hidden max-w-40 truncate lg:table-cell">
                        {booking.train.trainName} ({booking.train.trainNumber})
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {formatShortDate(booking.journeyDate)}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {booking.seats} · {TRAIN_CLASS_META[booking.classCode].label}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={booking.status} />
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <StatusBadge status={booking.paymentStatus} />
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {formatTaka(booking.totalAmount)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          asChild
                          variant="ghost"
                          size="icon"
                          aria-label={`View train for booking ${booking.bookingNumber}`}
                        >
                          <Link href={`/trains/${booking.trainId}`}>
                            <Eye className="size-4" aria-hidden />
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Pagination */}
          {!isLoading && !isError && total > PAGE_SIZE ? (
            <div className="mt-4 flex items-center justify-between gap-3 border-t pt-4">
              <p className="text-xs text-muted-foreground">
                Showing {from}–{to} of {total}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                >
                  <ArrowLeft className="size-3.5" aria-hidden />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= pages}
                  onClick={() => setPage((current) => Math.min(pages, current + 1))}
                >
                  Next
                  <ArrowRight className="size-3.5" aria-hidden />
                </Button>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <Ticket className="size-3.5" aria-hidden />
        Need help with a booking? Call 163 or visit any RailWay counter with your booking number.
      </p>
    </div>
  );
}
