'use client';

import { useSession } from '@/features/auth/use-session';

/**
 * Renders the signed-in user's first name inside headings (server pages can't
 * read the session — it lives in a cookie the client fetches). Falls back to
 * a placeholder until the session resolves.
 */
export function CurrentUser({ fallback = 'there' }: { fallback?: string }) {
  const { user, isLoading } = useSession();
  if (isLoading && !user) {
    return <span className="inline-block h-6 w-24 animate-pulse rounded bg-muted" />;
  }
  const name = user?.name?.trim();
  if (!name) return <>{fallback}</>;
  return <>{name.split(/\s+/)[0]}</>;
}
