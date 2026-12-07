import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const toneClasses: Record<string, string> = {
  // Booking / payment statuses
  PENDING: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  CONFIRMED: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  CANCELLED: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
  EXPIRED: 'bg-slate-500/15 text-slate-500 dark:text-slate-400',
  PAYMENT_FAILED: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
  UNPAID: 'bg-slate-500/15 text-slate-500 dark:text-slate-400',
  AUTHORIZED: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
  PAID: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  FAILED: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
  REFUNDED: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
  PARTIALLY_REFUNDED: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  // Trip statuses (contracts TripStatus)
  scheduled: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
  boarding: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  departed: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400',
  completed: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  // cancelled already covered above
};

interface StatusBadgeProps {
  status: string;
  className?: string;
}

/** Colored status chip driven by contracts status values. */
export function StatusBadge({ status, className }: StatusBadgeProps) {
  const tone = toneClasses[status] ?? 'bg-slate-500/15 text-slate-500 dark:text-slate-400';
  return (
    <Badge variant="outline" className={cn('border-transparent font-medium', tone, className)}>
      {status.replaceAll('_', ' ')}
    </Badge>
  );
}
