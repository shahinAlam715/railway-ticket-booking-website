'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, Plus, TrainFront } from 'lucide-react';
import { toast } from 'sonner';
import { TRAIN_TYPES, createTrainSchema, type Train } from '@railway/contracts';
import { ApiError, apiFetch } from '@/lib/api-client';
import { PageHeader } from '@/components/dashboard/page-header';
import { StatusBadge } from '@/components/dashboard/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

type FieldErrors = Partial<Record<string, string>>;

/**
 * Admin trains module: create form → POST /api/v1/trains (admin-only) →
 * the new train lands in MongoDB and appears in the list below.
 */
export default function AdminTrainsPage() {
  const [trains, setTrains] = useState<Train[] | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const [trainType, setTrainType] = useState<string>('Intercity');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiFetch<{ data: Train[] }>('/trains')
      .then((res) => {
        if (!cancelled) setTrains(res.data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setListError(err instanceof ApiError ? err.message : 'Could not load trains');
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const form = event.currentTarget;
    const fd = new FormData(form);
    const payload = {
      trainName: String(fd.get('trainName') ?? ''),
      trainNumber: String(fd.get('trainNumber') ?? ''),
      trainType,
      from: String(fd.get('from') ?? ''),
      to: String(fd.get('to') ?? ''),
      departureTime: String(fd.get('departureTime') ?? ''),
      arrivalTime: String(fd.get('arrivalTime') ?? ''),
      totalSeats: Number(fd.get('totalSeats')),
      ticketPrice: Number(fd.get('ticketPrice')),
    };

    // Client-side check with the same contracts schema the API enforces.
    const parsed = createTrainSchema.safeParse(payload);
    if (!parsed.success) {
      const errors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!errors[key]) errors[key] = issue.message;
      }
      setFieldErrors(errors);
      return;
    }

    setPending(true);
    try {
      const res = await apiFetch<{ data: Train }>('/trains', {
        method: 'POST',
        body: JSON.stringify(parsed.data),
      });
      toast.success(`Train ${res.data.trainNumber} (${res.data.trainName}) added`);
      form.reset();
      setTrainType('Intercity');
      // Optimistic insert — the API just confirmed this exact document.
      setTrains((prev) => [res.data, ...(prev ?? [])]);
      setListError(null);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Could not add the train';
      setFormError(message);
      toast.error(message);
    } finally {
      setPending(false);
    }
  }

  const err = (name: string) =>
    fieldErrors[name] ? <p className="text-xs text-destructive">{fieldErrors[name]}</p> : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Trains"
        description="Add trains to the network — they are saved to the database and appear in search right away."
        actions={
          <span className="inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm text-muted-foreground">
            <TrainFront className="size-4" aria-hidden />
            {trains === null ? '…' : trains.length} train(s)
          </span>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* ── Create form ─────────────────────────────────────────────── */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Plus className="size-4 text-muted-foreground" aria-hidden />
              Add a train
            </CardTitle>
            <CardDescription>All fields are required</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2 sm:col-span-2">
                <Label htmlFor="trainName">Train name</Label>
                <Input id="trainName" name="trainName" placeholder="Subarna Express" required />
                {err('trainName')}
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="trainNumber">Train number</Label>
                <Input id="trainNumber" name="trainNumber" placeholder="701" required />
                {err('trainNumber')}
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="trainType">Type</Label>
                <Select value={trainType} onValueChange={setTrainType}>
                  <SelectTrigger id="trainType" className="w-full">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    {TRAIN_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {err('trainType')}
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="from">From</Label>
                <Input id="from" name="from" placeholder="Dhaka" required />
                {err('from')}
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="to">To</Label>
                <Input id="to" name="to" placeholder="Chattogram" required />
                {err('to')}
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="departureTime">Departs</Label>
                <Input id="departureTime" name="departureTime" type="time" required />
                {err('departureTime')}
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="arrivalTime">Arrives</Label>
                <Input id="arrivalTime" name="arrivalTime" type="time" required />
                {err('arrivalTime')}
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="totalSeats">Total seats</Label>
                <Input
                  id="totalSeats"
                  name="totalSeats"
                  type="number"
                  min={1}
                  max={10000}
                  placeholder="450"
                  required
                />
                {err('totalSeats')}
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="ticketPrice">Ticket price (৳)</Label>
                <Input
                  id="ticketPrice"
                  name="ticketPrice"
                  type="number"
                  min={1}
                  placeholder="500"
                  required
                />
                {err('ticketPrice')}
              </div>

              {formError ? (
                <p role="alert" className="text-sm text-destructive sm:col-span-2">
                  {formError}
                </p>
              ) : null}

              <Button type="submit" disabled={pending} className="sm:col-span-2">
                {pending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                    Adding train…
                  </>
                ) : (
                  <>
                    <Plus className="size-4" aria-hidden />
                    Add train
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* ── Train list ──────────────────────────────────────────────── */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">All trains</CardTitle>
            <CardDescription>{listError ?? 'Live from the traindata collection'}</CardDescription>
          </CardHeader>
          <CardContent>
            {trains === null && !listError ? (
              <div className="space-y-2">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : trains && trains.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Train</TableHead>
                    <TableHead className="hidden sm:table-cell">Type</TableHead>
                    <TableHead>Route</TableHead>
                    <TableHead className="hidden md:table-cell">Timing</TableHead>
                    <TableHead className="hidden lg:table-cell">Seats</TableHead>
                    <TableHead className="text-right">Fare</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {trains.map((train) => (
                    <TableRow key={train._id}>
                      <TableCell>
                        <p className="font-medium">{train.trainName}</p>
                        <p className="text-xs text-muted-foreground">#{train.trainNumber}</p>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">{train.trainType}</TableCell>
                      <TableCell>
                        {train.from} → {train.to}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <p className="text-sm">
                          {train.departureTime} – {train.arrivalTime}
                        </p>
                        <p className="text-xs text-muted-foreground">{train.journeyDuration}</p>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        {train.availableSeats}/{train.totalSeats}
                      </TableCell>
                      <TableCell className="text-right font-medium">৳{train.ticketPrice}</TableCell>
                      <TableCell className="text-right">
                        <StatusBadge status={train.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No trains yet — add the first one with the form.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
