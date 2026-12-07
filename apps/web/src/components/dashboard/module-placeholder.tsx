import type { LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface ModulePlaceholderProps {
  icon: LucideIcon;
  title: string;
  description: string;
  className?: string;
}

/**
 * Empty state for console modules whose UI lands with a later phase.
 * The shell, guard, and routing around it are already in place.
 */
export function ModulePlaceholder({
  icon: Icon,
  title,
  description,
  className,
}: ModulePlaceholderProps) {
  return (
    <div
      className={cn(
        'rounded-xl border bg-card p-8 text-center text-card-foreground shadow-sm sm:p-12',
        className,
      )}
    >
      <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-sky-500 text-white shadow-lg shadow-indigo-500/25">
        <Icon className="size-6" aria-hidden />
      </span>
      <h2 className="mt-5 text-lg font-semibold">{title}</h2>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-balance text-muted-foreground">
        {description}
      </p>
      <Badge
        variant="outline"
        className="mt-4 border-transparent bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300"
      >
        Design scaffold — data wiring comes later
      </Badge>
      <p className="mt-4 text-xs text-muted-foreground">Use the sidebar to move between modules.</p>
    </div>
  );
}
