import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  className?: string;
}

/** Shared heading block for landing-page sections (eyebrow + title + description). */
export function SectionHeading({ eyebrow, title, description, className }: SectionHeadingProps) {
  return (
    <div
      className={cn('mx-auto flex max-w-2xl flex-col items-center gap-3 text-center', className)}
    >
      <p className="text-xs font-semibold tracking-widest text-indigo-600 uppercase">{eyebrow}</p>
      <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{title}</h2>
      {description ? (
        <p className="text-base text-muted-foreground sm:text-lg">{description}</p>
      ) : null}
    </div>
  );
}
