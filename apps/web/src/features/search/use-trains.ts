'use client';

import { useQuery } from '@tanstack/react-query';
import type { SearchTrainsQuery, Train } from '@railway/contracts';
import { apiFetch } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-client';

/**
 * Full timetable — the landing-page search uses it to build its station
 * pickers (there is no dedicated stations endpoint yet).
 */
export function useTrains() {
  return useQuery({
    queryKey: queryKeys.trains.list(),
    queryFn: async () => (await apiFetch<{ data: Train[] }>('/trains')).data,
    staleTime: 60_000,
  });
}

/** Public passenger search — GET /trains/search?from=&to=&date=. */
export function useTrainSearch(params: SearchTrainsQuery, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.search.results(params),
    enabled,
    queryFn: async () => {
      const search = new URLSearchParams();
      if (params.from) search.set('from', params.from);
      if (params.to) search.set('to', params.to);
      if (params.date) search.set('date', params.date);
      const suffix = search.toString();
      return (await apiFetch<{ data: Train[] }>(`/trains/search${suffix ? `?${suffix}` : ''}`))
        .data;
    },
  });
}
