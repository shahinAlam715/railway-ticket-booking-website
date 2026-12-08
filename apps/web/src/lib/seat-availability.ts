/**
 * Seat-availability presentation shared by the search results, train details
 * and booking summary: chip text, bar colour, and copy for the three states.
 */
export interface SeatTone {
  /** Text-only classes (for captions on a neutral background). */
  text: string;
  /** Chip classes: tinted background + `text`. */
  chip: string;
  /** Progress-bar classes. */
  bar: string;
  /** User-facing label. */
  label: string;
}

export function seatTone(available: number): SeatTone {
  if (available <= 0) {
    const text = 'text-rose-600 dark:text-rose-400';
    return { text, chip: `bg-rose-500/15 ${text}`, bar: 'bg-rose-500', label: 'Sold out' };
  }
  if (available <= 20) {
    const text = 'text-amber-600 dark:text-amber-400';
    return {
      text,
      chip: `bg-amber-500/15 ${text}`,
      bar: 'bg-amber-500',
      label: `${available} seats left`,
    };
  }
  const text = 'text-emerald-600 dark:text-emerald-400';
  return {
    text,
    chip: `bg-emerald-500/15 ${text}`,
    bar: 'bg-emerald-500',
    label: `${available} seats`,
  };
}

/** Filled width for the availability bar (always ≥1% so it stays visible). */
export function seatPercent(available: number, total: number): number {
  if (total <= 0) return 0;
  return Math.max(1, Math.min(100, Math.round((available / total) * 100)));
}
