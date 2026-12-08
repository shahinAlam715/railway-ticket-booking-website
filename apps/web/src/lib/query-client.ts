'use client';

import { QueryClient } from '@tanstack/react-query';

/**
 * Shared TanStack Query client + query-key factory.
 * Query keys are centralized so invalidation never depends on string literals
 * scattered across components (see docs/08-project-structure.md).
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  });
}

/**
 * Query key factory — namespaces are populated per roadmap phase:
 * search (4), bookings (5), tickets (7), admin/operator (8).
 */
export const queryKeys = {
  trains: {
    all: ['trains'] as const,
    list: () => ['trains', 'list'] as const,
    detail: (trainId: string) => ['trains', 'detail', trainId] as const,
  },
  stations: {
    all: ['stations'] as const,
    list: (search: string) => ['stations', 'list', search] as const,
  },
  search: {
    results: (params: Record<string, unknown>) => ['search', params] as const,
    seatMap: (tripId: string) => ['seat-map', tripId] as const,
  },
  bookings: {
    all: ['bookings'] as const,
    list: (params: Record<string, unknown>) => ['bookings', 'list', params] as const,
    detail: (bookingNumber: string) => ['bookings', 'detail', bookingNumber] as const,
  },
  me: ['me'] as const,
} as const;
