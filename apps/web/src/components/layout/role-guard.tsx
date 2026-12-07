'use client';

import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import type { Role } from '@railway/contracts';
import { useSession } from '@/features/auth/use-session';
import { dashboardHomeFor, normalizeRole } from '@/lib/dashboard-nav';

interface RoleGuardProps {
  /** Roles allowed into this console. */
  allow: Role[];
  children: ReactNode;
}

/**
 * Client-side console guard: waits for the session, bounces guests to
 * sign-in, and sends signed-in users to their own console when they open
 * the wrong one.
 *
 * UX only — the API independently enforces roles with `requireRole(...)`
 * (docs/06), so this must never be treated as the security boundary.
 */
export function RoleGuard({ allow, children }: RoleGuardProps) {
  const router = useRouter();
  const { user, isAuthenticated, isLoading } = useSession();
  const role = normalizeRole(user?.role);

  const allowed = isAuthenticated && allow.includes(role);
  // Stable dep: `allow` is a fresh array literal on every render of the layout.
  const allowKey = allow.join(',');

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.replace('/sign-in');
    } else if (!allowKey.split(',').includes(role)) {
      router.replace(dashboardHomeFor(role));
    }
  }, [isLoading, isAuthenticated, role, allowKey, router]);

  // Still resolving the session — avoid flashing the wrong screen.
  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center" role="status">
        <span className="size-8 animate-spin rounded-full border-2 border-muted border-t-primary" />
        <span className="sr-only">Loading session…</span>
      </div>
    );
  }

  // Wrong console (redirect in flight) or guest (redirect in flight).
  if (!allowed) return null;

  return <>{children}</>;
}
