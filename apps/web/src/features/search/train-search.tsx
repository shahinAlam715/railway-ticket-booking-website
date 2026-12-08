'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  CalendarDays,
  CircleAlert,
  Search,
  TrainFront,
} from 'lucide-react';
import type { SearchTrainsQuery, Train } from '@railway/contracts';
import { SectionHeading } from '@/components/sections/section-heading';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useSession } from '@/features/auth/use-session';
import { formatJourneyDate, todayISO } from '@/lib/dates';
import { seatPercent, seatTone } from '@/lib/seat-availability';
import { cn } from '@/lib/utils';
import { useTrainSearch, useTrains } from './use-trains';

/** Corridors offered as one-tap shortcuts before the passenger searches. */
const QUICK_ROUTES: { from: string; to: string }[] = [
  { from: 'Dhaka', to: 'Chattogram' },
  { from: 'Dhaka', to: 'Sylhet' },
  { from: 'Dhaka', to: 'Rajshahi' },
  { from: 'Dhaka', to: 'Khulna' },
];

/** One search result: identity, timetable, live seat bar, fare, CTA. */
function TrainResultRow({ train }: { train: Train }) {
  const soldOut = train.availableSeats <= 0;
  const tone = seatTone(train.availableSeats);
  const percent = seatPercent(train.availableSeats, train.totalSeats);
  // HH:MM strings compare correctly — arrival before departure = overnight.
  const overnight = train.arrivalTime <= train.departureTime;

  return (
    <Card className="gap-3 py-0 transition-shadow duration-300 hover:shadow-lg hover:shadow-indigo-500/10">
      <div className="flex flex-col gap-4 px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:gap-5">
        {/* Train identity */}
        <div className="flex min-w-0 items-center gap-3 lg:w-44">
          <span
            aria-hidden
            className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-sky-500 text-white shadow-md shadow-indigo-500/25"
          >
            <TrainFront className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold">{train.trainName}</p>
            <p className="text-xs text-muted-foreground">
              #{train.trainNumber} · {train.trainType}
            </p>
          </div>
        </div>

        {/* Timetable */}
        <div className="flex flex-1 items-center gap-3">
          <div className="min-w-0">
            <p className="font-mono text-lg leading-none font-bold">{train.departureTime}</p>
            <p className="mt-1 truncate text-xs text-muted-foreground">{train.from}</p>
          </div>

          <div className="flex min-w-20 flex-1 flex-col items-center gap-1">
            <span className="text-[11px] font-medium text-muted-foreground">
              {train.journeyDuration}
            </span>
            <span aria-hidden className="flex w-full items-center gap-2">
              <span className="h-px flex-1 bg-border" />
              <ArrowRight className="size-3.5 text-indigo-600" />
              <span className="h-px flex-1 bg-border" />
            </span>
            <span className="text-[11px] text-muted-foreground">
              {overnight ? 'arrives next day' : 'same day'}
            </span>
          </div>

          <div className="min-w-0 text-right">
            <p className="font-mono text-lg leading-none font-bold">{train.arrivalTime}</p>
            <p className="mt-1 truncate text-xs text-muted-foreground">{train.to}</p>
          </div>
        </div>

        {/* Seat availability + fare + CTA */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 lg:justify-end">
          <div className="min-w-36 flex-1 lg:w-40 lg:flex-none">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className={cn('font-medium', tone.chip)}>{tone.label}</span>
              <span className="font-mono text-muted-foreground">{percent}%</span>
            </div>
            <div aria-hidden className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={cn('h-full rounded-full transition-all duration-500', tone.bar)}
                style={{ width: `${percent}%` }}
              />
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {train.availableSeats} of {train.totalSeats} seats
            </p>
          </div>

          <div className="text-right">
            <p className="text-[11px] text-muted-foreground">Fare</p>
            <p className="text-lg leading-none font-bold">৳{train.ticketPrice}</p>
          </div>

          {soldOut ? (
            <Button size="sm" className="h-9 px-4" disabled>
              Sold out
            </Button>
          ) : (
            <Button asChild size="sm" className="h-9 px-4">
              <Link href={`/trains/${train._id}`}>
                View details
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

/** Static shell shown while the search page's URL params hydrate. */
export function TrainSearchFallback() {
  return (
    <section
      id="search"
      aria-busy
      className="scroll-mt-20 border-y bg-gradient-to-b from-background to-indigo-50/40 py-16 sm:py-20 dark:to-indigo-950/20"
    >
      <div className="mx-auto w-full max-w-6xl px-4">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-9 w-72" />
          <Skeleton className="h-5 w-96 max-w-full" />
        </div>
        <div className="mx-auto mt-10 max-w-4xl rounded-2xl border bg-card p-5 shadow-xl shadow-indigo-950/5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Landing-page train search: station pickers + date → live results from
 * GET /api/v1/trains/search, visualised as timetable rows with seat bars.
 *
 * The wrapper reads `?from=&to=` (popular-route cards link here) and keys the
 * panel on those params, so a new corridor remounts with a fresh form and an
 * auto-run search — no effect-driven state syncing.
 */
export function TrainSearch() {
  const searchParams = useSearchParams();
  const fromParam = searchParams.get('from') ?? '';
  const toParam = searchParams.get('to') ?? '';

  return (
    <TrainSearchPanel
      key={`${fromParam}::${toParam}`}
      initialFrom={fromParam}
      initialTo={toParam}
    />
  );
}

function TrainSearchPanel({ initialFrom, initialTo }: { initialFrom: string; initialTo: string }) {
  const { isAuthenticated } = useSession();

  const {
    data: trains,
    isLoading: stationsLoading,
    isError: stationsFailed,
    refetch: refetchTrains,
  } = useTrains();

  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  const [date, setDate] = useState(todayISO);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<SearchTrainsQuery | null>(
    initialFrom && initialTo ? { from: initialFrom, to: initialTo, date: todayISO() } : null,
  );

  const stations = useMemo(() => {
    const unique = new Set<string>();
    for (const train of trains ?? []) {
      unique.add(train.from);
      unique.add(train.to);
    }
    return [...unique].sort((a, b) => a.localeCompare(b));
  }, [trains]);

  const {
    data: results,
    isFetching,
    isError: searchFailed,
    error: searchError,
    refetch: refetchSearch,
  } = useTrainSearch(submitted ?? {}, submitted !== null);

  function runSearch(nextFrom: string, nextTo: string) {
    if (!nextFrom || !nextTo) {
      setFormError('Pick both a departure and an arrival station.');
      return;
    }
    if (nextFrom === nextTo) {
      setFormError('Departure and arrival stations must be different.');
      return;
    }
    setFormError(null);
    setSubmitted({ from: nextFrom, to: nextTo, date });
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    runSearch(from, to);
  }

  function swapStations() {
    setFrom(to);
    setTo(from);
    if (submitted?.from && submitted?.to) {
      runSearch(to, from);
    }
  }

  const stationPicker = (
    id: string,
    label: string,
    value: string,
    onChange: (v: string) => void,
  ) => (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className="text-xs tracking-wide text-muted-foreground uppercase">
        {label}
      </Label>
      <Select value={value} onValueChange={onChange} disabled={stationsLoading}>
        <SelectTrigger id={id} className="h-11 w-full justify-between text-base">
          <SelectValue
            placeholder={stationsLoading ? 'Loading stations…' : `Select ${label.toLowerCase()}`}
          />
        </SelectTrigger>
        <SelectContent>
          {stations.map((station) => (
            <SelectItem key={station} value={station}>
              {station}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );

  return (
    <section
      id="search"
      className="scroll-mt-20 border-y bg-gradient-to-b from-background to-indigo-50/40 py-16 sm:py-20 dark:to-indigo-950/20"
    >
      <div className="mx-auto w-full max-w-6xl px-4">
        <SectionHeading
          eyebrow="Search trains"
          title="Find a train for your destination"
          description="Choose your stations and travel date to see every active train on that route — timetable, seats left and fare, side by side."
        />

        {/* ── Search panel ─────────────────────────────────────────── */}
        <div className="mx-auto mt-10 max-w-4xl rounded-2xl border bg-card p-4 shadow-xl shadow-indigo-950/5 sm:p-6">
          {stationsFailed ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2.5 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
              <span className="flex items-center gap-2">
                <CircleAlert className="size-4 shrink-0" aria-hidden />
                Could not load stations — is the API running?
              </span>
              <Button size="sm" variant="outline" onClick={() => void refetchTrains()}>
                Retry
              </Button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="flex flex-col gap-4 lg:flex-row lg:items-end">
              {/* From ⇄ To */}
              <div className="grid flex-1 items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
                {stationPicker('search-from', 'From', from, setFrom)}

                <button
                  type="button"
                  onClick={swapStations}
                  aria-label="Swap departure and arrival stations"
                  title="Swap stations"
                  className="mb-0.5 hidden size-10 shrink-0 items-center justify-center justify-self-center rounded-full border bg-background text-muted-foreground transition-colors hover:border-indigo-300 hover:text-indigo-600 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:flex dark:hover:border-indigo-800"
                >
                  <ArrowLeftRight className="size-4" aria-hidden />
                </button>

                {stationPicker('search-to', 'To', to, setTo)}
              </div>

              {/* Date + submit */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor="search-date"
                    className="text-xs tracking-wide text-muted-foreground uppercase"
                  >
                    Journey date
                  </Label>
                  <div className="relative">
                    <CalendarDays
                      aria-hidden
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                    />
                    <Input
                      id="search-date"
                      type="date"
                      value={date}
                      min={todayISO()}
                      onChange={(event) => setDate(event.target.value)}
                      className="h-11 pl-9 md:text-sm"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  className="h-11 shrink-0 px-6"
                  disabled={isFetching || stationsLoading}
                >
                  {isFetching ? 'Searching…' : 'Search trains'}
                  <Search className="size-4" aria-hidden />
                </Button>
              </div>
            </form>
          )}

          {formError ? (
            <p role="alert" className="mt-3 text-sm text-destructive">
              {formError}
            </p>
          ) : null}
        </div>

        {/* ── Results ──────────────────────────────────────────────── */}
        <div className="mx-auto mt-10 max-w-4xl">
          {submitted === null ? (
            /* Idle: quick corridors instead of an empty screen. */
            <div className="rounded-2xl border border-dashed bg-card/60 p-6 text-center sm:p-10">
              <span
                aria-hidden
                className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-sky-500 text-white shadow-lg shadow-indigo-500/25"
              >
                <TrainFront className="size-6" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">Pick your stations to get started</h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-muted-foreground">
                You&apos;ll see live timetables, how many seats are left on each train and the exact
                fare — no account needed to search.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {QUICK_ROUTES.map((route) => (
                  <Button
                    key={`${route.from}-${route.to}`}
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 rounded-full"
                    onClick={() => {
                      setFrom(route.from);
                      setTo(route.to);
                      runSearch(route.from, route.to);
                    }}
                  >
                    {route.from} → {route.to}
                    <ArrowRight className="size-3.5" aria-hidden />
                  </Button>
                ))}
              </div>
            </div>
          ) : isFetching && !results ? (
            <div className="space-y-4" aria-busy aria-label="Searching for trains">
              {[0, 1, 2].map((index) => (
                <Skeleton key={index} className="h-28 w-full rounded-xl" />
              ))}
            </div>
          ) : searchFailed ? (
            <div className="rounded-2xl border border-rose-300 bg-rose-50 p-6 text-center text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
              <CircleAlert className="mx-auto size-6" aria-hidden />
              <p className="mt-2 font-medium">Search failed</p>
              <p className="mt-1">
                {searchError instanceof Error ? searchError.message : 'Something went wrong.'}
              </p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="mt-4"
                onClick={() => void refetchSearch()}
              >
                Try again
              </Button>
            </div>
          ) : results && results.length > 0 ? (
            <>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h3 className="flex flex-wrap items-center gap-2 text-lg font-semibold sm:text-xl">
                    {submitted.from}
                    <ArrowRight className="size-4 text-indigo-600" aria-hidden />
                    {submitted.to}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {formatJourneyDate(submitted.date ?? todayISO())} · {results.length} train
                    {results.length === 1 ? '' : 's'} available
                  </p>
                </div>
                <span className="rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
                  Live seat counts
                </span>
              </div>

              <div className="mt-5 space-y-4">
                {results.map((train) => (
                  <TrainResultRow key={train._id} train={train} />
                ))}
              </div>

              {!isAuthenticated ? (
                <p className="mt-5 text-center text-sm text-muted-foreground">
                  Found your train?{' '}
                  <Link
                    href="/sign-up"
                    className="font-medium text-indigo-600 underline-offset-4 hover:underline"
                  >
                    Create a free account
                  </Link>{' '}
                  to reserve a seat.
                </p>
              ) : null}
            </>
          ) : (
            /* Empty state with a one-tap reverse route. */
            <div className="rounded-2xl border border-dashed bg-card/60 p-6 text-center sm:p-10">
              <span
                aria-hidden
                className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
              >
                <TrainFront className="size-6" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">No trains found</h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-muted-foreground">
                There are no active trains from {submitted.from} to {submitted.to} right now. Try
                the reverse route or another station pair.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 rounded-full"
                  onClick={() => {
                    setFrom(submitted.to ?? from);
                    setTo(submitted.from ?? to);
                    runSearch(submitted.to ?? '', submitted.from ?? '');
                  }}
                >
                  <ArrowLeftRight className="size-3.5" aria-hidden />
                  Search {submitted.to} → {submitted.from}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 rounded-full"
                  onClick={() => setSubmitted(null)}
                >
                  Clear search
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
