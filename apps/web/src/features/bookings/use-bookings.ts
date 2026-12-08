'use client';

import { useQuery } from '@tanstack/react-query';
import type { Booking, BookingStatus } from '@railway/contracts';
import { ApiError, apiFetch } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-client';

// A `type` (not `interface`) so the literal keeps the implicit index
// signature the shared query-key factory expects.
export type MyBookingsParams = {
  status?: BookingStatus;
  page: number;
  limit: number;
};

export interface MyBookingsPage {
  items: Booking[];
  page: number;
  limit: number;
  total: number;
}

/**
 * The signed-in passenger's own booking history — GET /api/v1/bookings.
 * 401 is not retried (a signed-out visitor stays signed-out; the dashboard
 * RoleGuard handles that case).
 */
export function useMyBookings(params: MyBookingsParams) {
  return useQuery({
    queryKey: queryKeys.bookings.list(params),
    staleTime: 15_000,
    retry: (failureCount, error) =>
      !(error instanceof ApiError && error.status === 401) && failureCount < 1,
    queryFn: async () => {
      const search = new URLSearchParams({
        page: String(params.page),
        limit: String(params.limit),
      });
      if (params.status) search.set('status', params.status);

      const res = await apiFetch<{
        data: Booking[];
        meta: { page: number; limit: number; total: number };
      }>(`/bookings?${search.toString()}`);
      return { items: res.data, ...res.meta } satisfies MyBookingsPage;
    },
  });
}
