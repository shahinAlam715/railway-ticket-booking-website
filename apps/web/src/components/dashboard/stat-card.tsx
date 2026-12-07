import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  hint?: string;
  tone?: 'sky' | 'indigo' | 'emerald' | 'amber' | 'violet';
  /** Stagger delay in ms for the entrance animation. */
  delay?: number;
}

const toneClasses: Record<NonNullable<StatCardProps['tone']>, string> = {
  sky: 'from-sky-500 to-blue-600 shadow-sky-500/25',
  indigo: 'from-indigo-500 to-violet-600 shadow-indigo-500/25',
  emerald: 'from-emerald-500 to-teal-600 shadow-emerald-500/25',
  amber: 'from-amber-500 to-orange-600 shadow-amber-500/25',
  violet: 'from-violet-500 to-fuchsia-600 shadow-violet-500/25',
};

/** Dashboard KPI card: gradient icon chip + value + optional hint. */
export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone = 'indigo',
  delay,
}: StatCardProps) {
  return (
    <div
      className="rounded-xl border bg-card p-4 text-card-foreground shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-3 motion-safe:duration-500"
      style={delay ? { animationDelay: `${delay}ms` } : undefined}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {label}
          </p>
          <p className="text-2xl font-bold tracking-tight">{value}</p>
          {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
        </div>
        <span
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-white shadow-lg',
            toneClasses[tone],
          )}
        >
          <Icon className="size-5" aria-hidden />
        </span>
      </div>
    </div>
  );
}
