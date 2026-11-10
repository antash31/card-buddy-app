// #genai: Query hook for Best use of points. Balances live in Points Bank, so this is read fresh on every visit.
import { useQuery } from '@tanstack/react-query';

import { useRefetchOnFocus } from '@/hooks/useRefetchOnFocus';

import * as bestPointsApi from '../api/bestPointsApi';

export const bestPointsKeys = {
  overview: ['best-points'],
};

export function useBestPoints() {
  const query = useQuery({
    queryKey: bestPointsKeys.overview,
    queryFn: bestPointsApi.fetchBestPoints,
    staleTime: 0,
    refetchOnMount: 'always',
  });
  useRefetchOnFocus(query);
  return query;
}
