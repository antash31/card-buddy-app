// #genai: Query hooks for 1:1 consultations. Writes return the recomputed overview, so the cache is set
// from the response rather than refetched.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useRefetchOnFocus } from '@/hooks/useRefetchOnFocus';
import { haptics } from '@/lib/haptics';

import * as consultationApi from '../api/consultationApi';

export const consultationKeys = {
  overview: ['consultations'],
};

// The team confirms requests outside the app, so a visit always asks again.
export function useConsultations() {
  const query = useQuery({
    queryKey: consultationKeys.overview,
    queryFn: consultationApi.fetchConsultations,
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
      queryClient.setQueryData(consultationKeys.overview, overview);
      haptics.success();
    },
    onError: () => haptics.error(),
  });
}

export function useRequestConsultation() {
  return useOverviewMutation(consultationApi.requestConsultation);
}

export function useCancelConsultation() {
  return useOverviewMutation(consultationApi.cancelConsultation);
}
