'use client';

import { authClient } from '@/lib/auth';

/**
 * Session state for the app (Phase 2): current user, auth status, sign-out.
 *
 * Wraps better-auth's `useSession` — it reads the session cookie through the
 * BFF proxy, keeps a short-lived cookie cache, and refreshes on window focus
 * and across tabs, so components never need to refetch manually.
 */
export function useSession() {
  const { data, error, isPending, refetch } = authClient.useSession();

  const user = data?.user ?? null;

  async function signOut() {
    await authClient.signOut();
    await refetch();
  }

  return {
    /** Better Auth user (id, name, email, role, banned...) or null. */
    user,
    session: data?.session ?? null,
    isAuthenticated: user !== null,
    /** True only before the first session response arrives. */
    isLoading: isPending,
    error,
    refetch,
    signOut,
  };
}
