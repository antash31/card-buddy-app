// #genai: Query hooks for the Loyalty tracker. Writes return the recomputed overview, so the cache is set
// from the response rather than refetched.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useRefetchOnFocus } from '@/hooks/useRefetchOnFocus';
import { haptics } from '@/lib/haptics';

import * as loyaltyApi from '../api/loyaltyApi';

export const loyaltyKeys = {
  overview: ['loyalty'],
};

// Offers end on a date, so the overview is recomputed on every visit.
export function useLoyalty() {
  const query = useQuery({
    queryKey: loyaltyKeys.overview,
    queryFn: loyaltyApi.fetchLoyalty,
    staleTime: 0,
    refetchOnMount: 'always',
  });
  useRefetchOnFocus(query);
  return query;
}

function useOverviewMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (overview) => {
      queryClient.setQueryData(loyaltyKeys.overview, overview);
      haptics.success();
    },
    onError: () => haptics.error(),
  });
}

export function useSaveMembership() {
  return useOverviewMutation(loyaltyApi.saveMembership);
}

export function useRemoveMembership() {
  return useOverviewMutation(loyaltyApi.removeMembership);
}
