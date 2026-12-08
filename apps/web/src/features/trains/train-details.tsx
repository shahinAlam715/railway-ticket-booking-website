'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Armchair,
  CalendarDays,
  Check,
  CircleAlert,
  Luggage,
  PlugZap,
  RefreshCw,
  ShieldCheck,
  TrainFront,
  Utensils,
  Users,
} from 'lucide-react';
import { TRAIN_CLASSES, TRAIN_CLASS_META, type TrainClass } from '@railway/contracts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { formatJourneyDate, formatShortDate, formatTaka, todayISO } from '@/lib/dates';
import { seatPercent, seatTone } from '@/lib/seat-availability';
import { cn } from '@/lib/utils';
import { useTrain } from './use-train';

/** What every coach carries — kept factual, no class-dependent promises. */
const AMENITIES = [
  { icon: Utensils, label: 'Food cart', hint: 'Meals & snacks at your seat' },
  { icon: PlugZap, label: 'Charging points', hint: 'Socket by every window seat' },
  { icon: ShieldCheck, label: 'Onboard security', hint: 'RAC staff in each coach' },
  { icon: Luggage, label: 'Luggage rack', hint: 'Overhead + end-of-coach space' },
  { icon: Armchair, label: 'Reclining seats', hint: 'Across all travel classes' },
  { icon: Users, label: 'Prayer area', hint: 'Separate space in coach 3' },
];

const GOOD_TO_KNOW = [
  'Report at the platform 30 minutes before departure.',
  'Carry the same NID or passport you booked with — it is checked at boarding.',
  'Free cancellation up to 24 hours before departure, refunded at the counter.',
  'Children under 3 travel free on an adult ticket (no separate seat).',
];

function DetailsSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:py-10">
      <Skeleton className="h-4 w-48" />
      <Skeleton className="h-64 w-full rounded-2xl" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Skeleton className="h-56 w-full rounded-2xl" />
          <Skeleton className="h-44 w-full rounded-2xl" />
        </div>
        <Skeleton className="h-72 w-full rounded-2xl" />
      </div>
    </div>
  );
}

function DetailsError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-16 text-center">
      <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600">
        <CircleAlert className="size-6" aria-hidden />
      </span>
      <h1 className="mt-4 text-xl font-semibold">We couldn&apos;t load this train</h1>
      <p className="mt-2 text-sm text-muted-foreground">{message}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button variant="outline" onClick={onRetry}>
          <RefreshCw className="size-4" aria-hidden />
          Try again
        </Button>
        <Button asChild>
          <Link href="/#search">Back to search</Link>
        </Button>
      </div>
    </div>
  );
}

/**
 * Train details page: timetable header, class picker, on-board info and a
 * sticky fare summary whose "Book now" hands the chosen date + class to the
 * booking page (`/bookings/new?train=&date=&class=`).
 */
export function TrainDetails({ trainId }: { trainId: string }) {
  const { data: train, isLoading, isError, error, refetch } = useTrain(trainId);
  const [date, setDate] = useState(todayISO);
  const [classCode, setClassCode] = useState<TrainClass>('SHOVAN_CHAIR');

  if (isLoading) return <DetailsSkeleton />;
  if (!train) {
    return (
      <DetailsError
        message={
          isError && error instanceof Error
            ? error.message
            : 'This train may have been removed from the timetable.'
        }
        onRetry={() => void refetch()}
      />
    );
  }

  const meta = TRAIN_CLASS_META[classCode];
  const farePerSeat = Math.round(train.ticketPrice * meta.fareMultiplier);
  const tone = seatTone(train.availableSeats);
  const percent = seatPercent(train.availableSeats, train.totalSeats);
  const soldOut = train.availableSeats <= 0;
  const overnight = train.arrivalTime <= train.departureTime;
  const bookingHref = `/bookings/new?train=${train._id}&date=${date}&class=${classCode}`;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
      {/* Back link */}
      <Link
        href="/#search"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to search results
      </Link>

      {/* ── Header card ─────────────────────────────────────────────── */}
      <div className="mt-4 overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-br from-indigo-600 via-indigo-600 to-sky-500 px-5 py-4 text-white sm:px-7">
          <div className="flex items-center gap-3">
            <span
              aria-hidden
              className="flex size-11 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25"
            >
              <TrainFront className="size-5" />
            </span>
            <div>
              <h1 className="text-lg leading-tight font-semibold sm:text-xl">{train.trainName}</h1>
              <p className="text-sm text-white/80">
                #{train.trainNumber} · {train.trainType} · Daily service
              </p>
            </div>
          </div>
          <Badge
            variant="outline"
            className="border-white/30 bg-white/10 text-white dark:border-white/30 dark:bg-white/10 dark:text-white"
          >
            {train.status === 'Active' ? 'Running on schedule' : 'Cancelled'}
          </Badge>
        </div>

        <div className="px-5 py-6 sm:px-7">
          <div className="flex items-center gap-3 sm:gap-6">
            <div className="min-w-0">
              <p className="font-mono text-3xl leading-none font-bold sm:text-4xl">
                {train.departureTime}
              </p>
              <p className="mt-2 truncate font-medium">{train.from}</p>
              <p className="text-xs text-muted-foreground">Departs</p>
            </div>

            <div className="flex min-w-24 flex-1 flex-col items-center gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                {train.journeyDuration}
              </span>
              <span aria-hidden className="flex w-full items-center gap-2">
                <span className="h-px flex-1 bg-border" />
                <TrainFront className="size-4 text-indigo-600" />
                <span className="h-px flex-1 bg-border" />
              </span>
              <span className="text-center text-[11px] text-muted-foreground">
                {overnight ? 'Overnight · arrives next day' : 'Same-day arrival'}
              </span>
            </div>

            <div className="min-w-0 text-right">
              <p className="font-mono text-3xl leading-none font-bold sm:text-4xl">
                {train.arrivalTime}
              </p>
              <p className="mt-2 truncate font-medium">{train.to}</p>
              <p className="text-xs text-muted-foreground">Arrives</p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 border-t bg-muted/40 px-5 py-4 sm:grid-cols-3 sm:px-7">
          <div>
            <p className="text-[11px] tracking-wide text-muted-foreground uppercase">
              Seats available
            </p>
            <p className={cn('mt-0.5 font-medium', tone.text)}>{tone.label}</p>
            <div aria-hidden className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={cn('h-full rounded-full', tone.bar)}
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
          <div>
            <p className="text-[11px] tracking-wide text-muted-foreground uppercase">Fare from</p>
            <p className="mt-1 text-lg font-semibold">{formatTaka(train.ticketPrice)}</p>
            <p className="text-xs text-muted-foreground">Base fare · Shovon Chair</p>
          </div>
          <div>
            <p className="text-[11px] tracking-wide text-muted-foreground uppercase">
              Journey date
            </p>
            <p className="mt-1 text-lg font-semibold">{formatShortDate(date)}</p>
            <p className="text-xs text-muted-foreground">{formatJourneyDate(date)}</p>
          </div>
        </div>
      </div>

      {/* ── Body ────────────────────────────────────────────────────── */}
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Date + class */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CalendarDays className="size-4 text-indigo-600" aria-hidden />
                Travel date &amp; class
              </CardTitle>
              <CardDescription>
                Fares below include the class upgrade — the booking page shows the final total.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex flex-col gap-2 sm:max-w-xs">
                <Label htmlFor="details-date" className="text-xs text-muted-foreground uppercase">
                  Journey date
                </Label>
                <Input
                  id="details-date"
                  type="date"
                  value={date}
                  min={todayISO()}
                  onChange={(event) => setDate(event.target.value)}
                  className="h-11 md:text-sm"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {TRAIN_CLASSES.map((code) => {
                  const classMeta = TRAIN_CLASS_META[code];
                  const selected = code === classCode;
                  const fare = Math.round(train.ticketPrice * classMeta.fareMultiplier);
                  return (
                    <button
                      key={code}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setClassCode(code)}
                      className={cn(
                        'rounded-xl border p-4 text-left transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                        selected
                          ? 'border-indigo-500 bg-indigo-500/5 shadow-sm ring-1 ring-indigo-500'
                          : 'hover:border-indigo-300 hover:bg-muted/50',
                      )}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 font-medium">
                          <span
                            aria-hidden
                            className={cn(
                              'flex size-4 items-center justify-center rounded-full border',
                              selected ? 'border-indigo-600 bg-indigo-600' : 'border-input',
                            )}
                          >
                            {selected ? <Check className="size-3 text-white" /> : null}
                          </span>
                          {classMeta.label}
                        </span>
                        <span className="font-semibold">{formatTaka(fare)}</span>
                      </span>
                      <span className="mt-2 flex flex-wrap gap-1.5">
                        {classMeta.perks.map((perk) => (
                          <span
                            key={perk}
                            className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground"
                          >
                            {perk}
                          </span>
                        ))}
                      </span>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* On board */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Armchair className="size-4 text-indigo-600" aria-hidden />
                On board
              </CardTitle>
              <CardDescription>Included with every ticket on this train</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {AMENITIES.map(({ icon: Icon, label, hint }) => (
                <div key={label} className="flex items-start gap-3">
                  <span
                    aria-hidden
                    className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300"
                  >
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{label}</p>
                    <p className="text-xs text-muted-foreground">{hint}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Before you travel */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="size-4 text-indigo-600" aria-hidden />
                Before you travel
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5">
                {GOOD_TO_KNOW.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm">
                    <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />
                    <span className="text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* ── Fare summary (sticky) ─────────────────────────────────── */}
        <div className="lg:sticky lg:top-20">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Fare summary</CardTitle>
              <CardDescription>
                {meta.label} · {formatShortDate(date)}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <dl className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Base fare</dt>
                  <dd className="font-medium">{formatTaka(train.ticketPrice)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">{meta.label} multiplier</dt>
                  <dd className="font-medium">×{meta.fareMultiplier}</dd>
                </div>
                <div className="flex items-center justify-between border-t border-dashed pt-2.5">
                  <dt className="font-medium">Per seat</dt>
                  <dd className="text-lg font-bold">{formatTaka(farePerSeat)}</dd>
                </div>
              </dl>

              <div className="rounded-lg bg-muted/60 p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className={cn('font-medium', tone.chip)}>{tone.label}</span>
                  <span className="font-mono text-muted-foreground">{percent}%</span>
                </div>
                <div
                  aria-hidden
                  className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted"
                >
                  <div
                    className={cn('h-full rounded-full', tone.bar)}
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  {train.availableSeats} of {train.totalSeats} seats on this train
                </p>
              </div>

              {soldOut ? (
                <Button className="h-11 w-full" disabled>
                  Sold out — no seats left
                </Button>
              ) : (
                <Button asChild className="h-11 w-full">
                  <Link href={bookingHref}>
                    Book now
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </Button>
              )}

              <p className="text-center text-xs text-muted-foreground">
                No card needed — pay at the counter. Hotline <strong>163</strong>, 8:00–22:00.
              </p>
            </CardContent>
          </Card>

          <p className="mt-4 text-center text-xs text-muted-foreground lg:text-left">
            Fares are indicative and include the class upgrade shown above.
          </p>
        </div>
      </div>
    </div>
  );
}
