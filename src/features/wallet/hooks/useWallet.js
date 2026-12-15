// #genai: Query hooks for the wallet features. Keys stay next to the hooks that own them.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRefetchOnFocus } from '@/hooks/useRefetchOnFocus';
import { haptics } from '@/lib/haptics';

import * as walletApi from '../api/walletApi';

export const walletKeys = {
  all: ['wallet'],
  audit: ['wallet', 'audit'],
  categorisation: ['wallet', 'categorisation'],
};

// The audit is a function of the user's *current* cards and the catalog, so it is
// recomputed whenever the screen opens rather than trusted from a cache that predates an added card.
//
// "Opens" needs two triggers: `refetchOnMount` for the first visit, and focus (`useRefetchOnFocus`)
// for every return to a screen the tab navigator kept mounted.
const ALWAYS_FRESH = { staleTime: 0, refetchOnMount: 'always' };

export function useAudit() {
  const query = useQuery({ queryKey: walletKeys.audit, queryFn: walletApi.fetchAudit, ...ALWAYS_FRESH });
  useRefetchOnFocus(query);
  return query;
}

const NO_REFETCH = () => {};

/**
 * Which card to use for which kind of spend (shown inside the audit results). Only asked for once an audit
 * exists: before that the API answers 409, and `refetch` ignores `enabled`, so focus gets a no-op.
 */
export function useCategorisation(enabled) {
  const query = useQuery({
    queryKey: walletKeys.categorisation,
    queryFn: walletApi.fetchCategorisation,
    enabled,
    ...ALWAYS_FRESH,
  });
  useRefetchOnFocus({ refetch: enabled ? query.refetch : NO_REFETCH });
  return query;
}

export function useSaveAudit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: walletApi.saveAudit,
    onSuccess: (data) => {
      // The response is the fresh audit state, so the results can render without a second round trip.
      queryClient.setQueryData(walletKeys.audit, data);
      // New spend moves cards between categories.
      queryClient.invalidateQueries({ queryKey: walletKeys.categorisation });
      haptics.success();
    },
    onError: () => haptics.error(),
  });
}

/** Answers a question the audit raised ("which version of this card do you hold?"). */
export function useAnswerFact() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: walletApi.answerFact,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: walletKeys.audit }),
        queryClient.invalidateQueries({ queryKey: walletKeys.categorisation }),
      ]);
      haptics.success();
    },
    onError: () => haptics.error(),
  });
}
