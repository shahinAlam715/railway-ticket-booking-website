/** Shared date + money formatting for the search / details / booking UI. */

/** Local YYYY-MM-DD — "today" means the user's today, not UTC's. */
export function todayISO(): string {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** "Friday, 8 December 2026"; falls back to the raw string when unparseable. */
export function formatJourneyDate(date: string): string {
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/** Short weekday label — "Fri, 8 Dec". */
export function formatShortDate(date: string): string {
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

/** Bangladeshi taka — whole amounts, thousands separated. */
export function formatTaka(amount: number): string {
  return `৳${amount.toLocaleString('en-US')}`;
}
