'use client';

import { useQuery } from '@tanstack/react-query';
import type { Train } from '@railway/contracts';
import { apiFetch } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-client';

/** Single train — powers the details page and the booking summary card. */
export function useTrain(trainId: string) {
  return useQuery({
    queryKey: queryKeys.trains.detail(trainId),
    enabled: Boolean(trainId),
    queryFn: async () => (await apiFetch<{ data: Train }>(`/trains/${trainId}`)).data,
  });
}
