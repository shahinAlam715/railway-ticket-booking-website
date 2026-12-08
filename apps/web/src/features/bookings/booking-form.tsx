'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  CalendarDays,
  CircleAlert,
  CircleCheck,
  Info,
  Loader2,
  ShieldCheck,
  Ticket,
  TrainFront,
} from 'lucide-react';
import {
  GENDERS,
  SEAT_PREFERENCES,
  TRAIN_CLASSES,
  TRAIN_CLASS_META,
  createBookingSchema,
  type Booking,
  type Gender,
  type SeatPreference,
  type TrainClass,
} from '@railway/contracts';
import { ApiError, apiFetch } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { formatJourneyDate, formatShortDate, formatTaka, todayISO } from '@/lib/dates';
import { seatTone } from '@/lib/seat-availability';
import { cn } from '@/lib/utils';
import { useTrain } from '@/features/trains/use-train';

type FieldErrors = Partial<Record<string, string>>;

interface BookingFormState {
  fullName: string;
  phone: string;
  nid: string;
  email: string;
  gender: Gender | '';
  journeyDate: string;
  seats: number;
  classCode: TrainClass;
  seatPreference: SeatPreference;
  notes: string;
}

const isTrainClass = (value: string): value is TrainClass =>
  (TRAIN_CLASSES as readonly string[]).includes(value);

const STEPS = ['Search', 'Train details', 'Confirm booking'];

function Stepper() {
  return (
    <nav aria-label="Booking steps" className="flex flex-wrap items-center gap-2 text-xs">
      {STEPS.map((step, index) => {
        const current = index === STEPS.length - 1;
        return (
          <span key={step} className="flex items-center gap-2">
            {index > 0 ? <ArrowRight className="size-3 text-muted-foreground" aria-hidden /> : null}
            <span
              className={cn(
                'rounded-full px-2.5 py-1',
                current
                  ? 'bg-indigo-500/10 font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                  : 'text-muted-foreground',
              )}
            >
              {index + 1}. {step}
            </span>
          </span>
        );
      })}
    </nav>
  );
}

function BookingSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:py-10">
      <Skeleton className="h-4 w-56" />
      <Skeleton className="h-9 w-72" />
      <div className="grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Skeleton className="h-96 w-full rounded-2xl" />
        <Skeleton className="h-72 w-full rounded-2xl" />
      </div>
    </div>
  );
}

/** Confirmation screen shown after POST /bookings succeeds. */
function BookingConfirmation({ booking }: { booking: Booking }) {
  const meta = TRAIN_CLASS_META[booking.classCode];

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:py-10">
      <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="bg-gradient-to-br from-emerald-600 to-teal-500 px-6 py-8 text-center text-white sm:px-8">
          <span
            aria-hidden
            className="mx-auto flex size-14 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/30"
          >
            <CircleCheck className="size-7" />
          </span>
          <h1 className="mt-4 text-2xl font-bold sm:text-3xl">Booking confirmed</h1>
          <p className="mt-1 text-sm text-white/85">
            Your seats are reserved. Show this booking number at the counter to collect your ticket.
          </p>
          <p className="mt-5 text-xs tracking-widest text-white/70 uppercase">Booking number</p>
          <p className="font-mono text-2xl font-bold tracking-widest sm:text-3xl">
            {booking.bookingNumber}
          </p>
          <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium ring-1 ring-white/30">
            <ShieldCheck className="size-3.5" aria-hidden />
            {booking.status} · {booking.paymentStatus === 'UNPAID' ? 'Pay at counter' : 'Paid'}
          </span>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          {/* Journey */}
          <div className="rounded-xl border bg-muted/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">{booking.train.trainName}</p>
                <p className="text-xs text-muted-foreground">
                  #{booking.train.trainNumber} · {booking.train.trainType}
                </p>
              </div>
              <span className="text-xs text-muted-foreground">
                {formatJourneyDate(booking.journeyDate)}
              </span>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <div>
                <p className="font-mono text-xl leading-none font-bold">
                  {booking.train.departureTime}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{booking.train.from}</p>
              </div>
              <div className="flex min-w-20 flex-1 flex-col items-center gap-1">
                <span className="text-[11px] text-muted-foreground">
                  {booking.train.journeyDuration}
                </span>
                <span aria-hidden className="flex w-full items-center gap-2">
                  <span className="h-px flex-1 bg-border" />
                  <TrainFront className="size-3.5 text-emerald-600" />
                  <span className="h-px flex-1 bg-border" />
                </span>
              </div>
              <div className="text-right">
                <p className="font-mono text-xl leading-none font-bold">
                  {booking.train.arrivalTime}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{booking.train.to}</p>
              </div>
            </div>
          </div>

          {/* Passenger + fare */}
          <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">Passenger</dt>
              <dd className="font-medium">{booking.passenger.fullName}</dd>
              <dd className="text-xs text-muted-foreground">
                {booking.passenger.phone} · NID {booking.passenger.nid}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Class &amp; seats</dt>
              <dd className="font-medium">
                {meta.label} · {booking.seats} seat{booking.seats === 1 ? '' : 's'}
              </dd>
              <dd className="text-xs text-muted-foreground">
                Preference: {booking.seatPreference.toLowerCase()}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Fare per seat</dt>
              <dd className="font-medium">{formatTaka(booking.farePerSeat)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Total to pay at counter</dt>
              <dd className="text-lg font-bold text-emerald-600">
                {formatTaka(booking.totalAmount)} {booking.currency}
              </dd>
            </div>
          </dl>

          <div className="flex items-start gap-2.5 rounded-lg border border-dashed bg-muted/40 p-3 text-xs text-muted-foreground">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              Reach the station 30 minutes before departure and bring the NID used above.
              Cancellations are free up to 24 hours before departure.
            </span>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button asChild variant="outline">
              <Link href="/#search">
                <ArrowLeft className="size-4" aria-hidden />
                Book another trip
              </Link>
            </Button>
            <Button asChild>
              <Link href="/dashboard/bookings">
                View my bookings
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Booking page: the train handed over from the details page renders as a
 * read-only summary, the passenger fills in their details, and the sticky
 * footer's Confirm Booking posts to POST /api/v1/bookings.
 */
export function BookingForm({
  trainId,
  initialDate,
  initialClass,
}: {
  trainId: string;
  initialDate?: string;
  initialClass?: string;
}) {
  const { data: train, isLoading, isError, error, refetch } = useTrain(trainId);

  const [form, setForm] = useState<BookingFormState>({
    fullName: '',
    phone: '',
    nid: '',
    email: '',
    gender: '',
    journeyDate: initialDate && /^\d{4}-\d{2}-\d{2}$/.test(initialDate) ? initialDate : todayISO(),
    seats: 1,
    classCode: initialClass && isTrainClass(initialClass) ? initialClass : 'SHOVAN_CHAIR',
    seatPreference: 'ANY',
    notes: '',
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [booking, setBooking] = useState<Booking | null>(null);

  function update<K extends keyof BookingFormState>(key: K, value: BookingFormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  if (!trainId) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-16 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
          <Ticket className="size-6" aria-hidden />
        </span>
        <h1 className="mt-4 text-xl font-semibold">No train selected</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Search for a route and pick a train first — its details will carry over here.
        </p>
        <Button asChild className="mt-6">
          <Link href="/#search">Search trains</Link>
        </Button>
      </div>
    );
  }

  if (isLoading) return <BookingSkeleton />;

  if (!train) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-16 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600">
          <CircleAlert className="size-6" aria-hidden />
        </span>
        <h1 className="mt-4 text-xl font-semibold">We couldn&apos;t load this train</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {isError && error instanceof Error
            ? error.message
            : 'It may have been removed from the timetable.'}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button variant="outline" onClick={() => void refetch()}>
            Try again
          </Button>
          <Button asChild>
            <Link href="/#search">Back to search</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (booking) return <BookingConfirmation booking={booking} />;

  const meta = TRAIN_CLASS_META[form.classCode];
  const farePerSeat = Math.round(train.ticketPrice * meta.fareMultiplier);
  const maxSeats = Math.max(0, Math.min(6, train.availableSeats));
  // Never show or book more seats than are actually left, even if the tab has
  // been open while someone else booked.
  const seats = Math.min(Math.max(form.seats, 1), Math.max(maxSeats, 1));
  const total = farePerSeat * seats;
  const soldOut = maxSeats === 0;
  const tone = seatTone(train.availableSeats);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const payload = {
      trainId,
      journeyDate: form.journeyDate,
      seats,
      classCode: form.classCode,
      seatPreference: form.seatPreference,
      passenger: {
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        nid: form.nid.trim(),
        ...(form.email.trim() ? { email: form.email.trim() } : {}),
        ...(form.gender ? { gender: form.gender } : {}),
      },
      ...(form.notes.trim() ? { notes: form.notes.trim() } : {}),
    };

    // Same contracts schema the API enforces — fail fast, field by field.
    const parsed = createBookingSchema.safeParse(payload);
    if (!parsed.success) {
      const errors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!errors[key]) errors[key] = issue.message;
      }
      setFieldErrors(errors);
      toast.error('Please check the highlighted fields');
      return;
    }

    setPending(true);
    try {
      const res = await apiFetch<{ data: Booking }>('/bookings', {
        method: 'POST',
        body: JSON.stringify(parsed.data),
      });
      setBooking(res.data);
      toast.success(`Booking ${res.data.bookingNumber} confirmed`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Could not create the booking';
      setFormError(message);
      toast.error(message);
    } finally {
      setPending(false);
    }
  }

  const err = (name: string) =>
    fieldErrors[name] ? <p className="text-xs text-destructive">{fieldErrors[name]}</p> : null;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
      <Link
        href={`/trains/${train._id}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to train details
      </Link>

      <div className="mt-4">
        <Stepper />
        <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">Confirm your booking</h1>
        <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground sm:text-base">
          The train below is carried over from your selection — just add the passenger details and
          confirm. Seats are held the moment you confirm.
        </p>
      </div>

      <form onSubmit={onSubmit} className="mt-6 grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
        {/* ── Left: passenger data ──────────────────────────────────── */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">Passenger details</CardTitle>
              <CardDescription>Must match the ID you&apos;ll present at boarding.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2 sm:col-span-2">
                <Label htmlFor="fullName">Full name</Label>
                <Input
                  id="fullName"
                  name="fullName"
                  autoComplete="name"
                  placeholder="Rahim Uddin"
                  value={form.fullName}
                  onChange={(event) => update('fullName', event.target.value)}
                  aria-invalid={Boolean(fieldErrors.fullName)}
                />
                {err('fullName')}
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="phone">Mobile number</Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="01712345678"
                  value={form.phone}
                  onChange={(event) => update('phone', event.target.value)}
                  aria-invalid={Boolean(fieldErrors.phone)}
                />
                {err('phone')}
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="nid">NID / Passport no.</Label>
                <Input
                  id="nid"
                  name="nid"
                  placeholder="1990123456789"
                  value={form.nid}
                  onChange={(event) => update('nid', event.target.value)}
                  aria-invalid={Boolean(fieldErrors.nid)}
                />
                {err('nid')}
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="email">
                  Email <span className="text-muted-foreground">(optional)</span>
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(event) => update('email', event.target.value)}
                  aria-invalid={Boolean(fieldErrors.email)}
                />
                {err('email')}
              </div>

              <div className="flex flex-col gap-2">
                <Label>
                  Gender <span className="text-muted-foreground">(optional)</span>
                </Label>
                <RadioGroup
                  value={form.gender}
                  onValueChange={(value) => update('gender', value as Gender | '')}
                  className="flex flex-row items-center gap-4 pt-1"
                >
                  {GENDERS.map((gender) => (
                    <Label
                      key={gender}
                      className="flex cursor-pointer items-center gap-2 text-sm font-normal"
                    >
                      <RadioGroupItem value={gender} />
                      {gender.charAt(0).toUpperCase() + gender.slice(1)}
                    </Label>
                  ))}
                </RadioGroup>
                {err('gender')}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CalendarDays className="size-4 text-indigo-600" aria-hidden />
                Journey preferences
              </CardTitle>
              <CardDescription>Adjust anything that differs from the default.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="journeyDate">Journey date</Label>
                <Input
                  id="journeyDate"
                  type="date"
                  min={todayISO()}
                  value={form.journeyDate}
                  onChange={(event) => update('journeyDate', event.target.value)}
                  aria-invalid={Boolean(fieldErrors.journeyDate)}
                />
                <p className="text-xs text-muted-foreground">
                  {formatJourneyDate(form.journeyDate)}
                </p>
                {err('journeyDate')}
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="seats">Seats</Label>
                <Select
                  value={String(seats)}
                  onValueChange={(value) => update('seats', Number(value))}
                  disabled={soldOut}
                >
                  <SelectTrigger id="seats" className="h-10 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: Math.max(maxSeats, 1) }, (_, index) => index + 1).map(
                      (count) => (
                        <SelectItem key={count} value={String(count)}>
                          {count} seat{count === 1 ? '' : 's'}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  {soldOut ? 'This train is sold out' : `Max ${maxSeats} per booking`}
                </p>
                {err('seats')}
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="classCode">Travel class</Label>
                <Select
                  value={form.classCode}
                  onValueChange={(value) => update('classCode', value as TrainClass)}
                >
                  <SelectTrigger id="classCode" className="h-10 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TRAIN_CLASSES.map((code) => (
                      <SelectItem key={code} value={code}>
                        {TRAIN_CLASS_META[code].label} ·{' '}
                        {formatTaka(
                          Math.round(train.ticketPrice * TRAIN_CLASS_META[code].fareMultiplier),
                        )}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">{meta.perks.join(' · ')}</p>
                {err('classCode')}
              </div>

              <div className="flex flex-col gap-2">
                <Label>Seat preference</Label>
                <RadioGroup
                  value={form.seatPreference}
                  onValueChange={(value) => update('seatPreference', value as SeatPreference)}
                  className="flex flex-row flex-wrap items-center gap-4 pt-1"
                >
                  {SEAT_PREFERENCES.map((preference) => (
                    <Label
                      key={preference}
                      className="flex cursor-pointer items-center gap-2 text-sm font-normal"
                    >
                      <RadioGroupItem value={preference} />
                      {preference.charAt(0) + preference.slice(1).toLowerCase()}
                    </Label>
                  ))}
                </RadioGroup>
                {err('seatPreference')}
              </div>

              <div className="flex flex-col gap-2 sm:col-span-2">
                <Label htmlFor="notes">
                  Notes <span className="text-muted-foreground">(optional)</span>
                </Label>
                <textarea
                  id="notes"
                  rows={3}
                  maxLength={300}
                  placeholder="Anything the counter staff should know (e.g. travelling with an infant)."
                  value={form.notes}
                  onChange={(event) => update('notes', event.target.value)}
                  className="w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm"
                />
                {err('notes')}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ── Right: train + price ──────────────────────────────────── */}
        <div className="space-y-6 lg:sticky lg:top-20">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <TrainFront className="size-4 text-indigo-600" aria-hidden />
                {train.trainName}
              </CardTitle>
              <CardDescription>
                #{train.trainNumber} · {train.trainType} · Default selection
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-3">
                <div className="min-w-0">
                  <p className="font-mono text-lg leading-none font-bold">{train.departureTime}</p>
                  <p className="mt-1 truncate text-xs text-muted-foreground">{train.from}</p>
                </div>
                <div className="flex min-w-16 flex-1 flex-col items-center gap-1">
                  <span className="text-[11px] text-muted-foreground">{train.journeyDuration}</span>
                  <span aria-hidden className="flex w-full items-center gap-2">
                    <span className="h-px flex-1 bg-border" />
                    <ArrowRight className="size-3.5 text-indigo-600" />
                    <span className="h-px flex-1 bg-border" />
                  </span>
                </div>
                <div className="min-w-0 text-right">
                  <p className="font-mono text-lg leading-none font-bold">{train.arrivalTime}</p>
                  <p className="mt-1 truncate text-xs text-muted-foreground">{train.to}</p>
                </div>
              </div>

              <dl className="space-y-1.5 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Journey date</dt>
                  <dd className="font-medium">{formatShortDate(form.journeyDate)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Class</dt>
                  <dd className="font-medium">{meta.label}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Seats</dt>
                  <dd className="font-medium">
                    {seats} seat{seats === 1 ? '' : 's'}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Availability</dt>
                  <dd className={cn('font-medium', tone.text)}>{tone.label}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Banknote className="size-4 text-emerald-600" aria-hidden />
                Fare breakdown
              </CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Base fare</dt>
                  <dd className="font-medium">{formatTaka(train.ticketPrice)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">
                    {meta.label} (×{meta.fareMultiplier})
                  </dt>
                  <dd className="font-medium">{formatTaka(farePerSeat)} / seat</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">
                    × {seats} seat{seats === 1 ? '' : 's'}
                  </dt>
                  <dd className="font-medium">{formatTaka(total)}</dd>
                </div>
                <div className="flex items-center justify-between border-t border-dashed pt-2.5">
                  <dt className="font-semibold">Total</dt>
                  <dd className="text-xl font-bold">{formatTaka(total)}</dd>
                </div>
              </dl>
              <p className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
                <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                Pay at the counter — no online payment needed. Free cancellation up to 24 hours
                before departure.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* ── Sticky confirm bar ────────────────────────────────────── */}
        <div className="sticky bottom-0 z-20 -mx-4 flex flex-col gap-3 rounded-t-xl border-t bg-background/95 px-4 py-3 shadow-[0_-8px_24px_rgba(15,23,42,0.06)] backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:px-5 lg:col-span-2 dark:shadow-[0_-8px_24px_rgba(0,0,0,0.4)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-muted-foreground">Total fare</p>
              <p className="text-xl leading-tight font-bold">
                {formatTaka(total)}{' '}
                <span className="text-xs font-normal text-muted-foreground">
                  · {seats} seat{seats === 1 ? '' : 's'} × {formatTaka(farePerSeat)}
                </span>
              </p>
            </div>
            <Button type="submit" className="h-11 px-6 sm:px-8" disabled={pending || soldOut}>
              {pending ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  Confirming…
                </>
              ) : soldOut ? (
                'Sold out'
              ) : (
                <>
                  Confirm Booking
                  <ArrowRight className="size-4" aria-hidden />
                </>
              )}
            </Button>
          </div>
          {formError ? (
            <p role="alert" className="text-sm text-destructive">
              {formError}
            </p>
          ) : null}
        </div>
      </form>
    </div>
  );
}
