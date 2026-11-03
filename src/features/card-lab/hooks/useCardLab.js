// #genai: Query hooks for Card Lab. The list and the card page share one query: the whole nest.
// A card's details and its transactions are separate queries so each tab loads on its own.
import { useQuery } from '@tanstack/react-query';

import { useRefetchOnFocus } from '@/hooks/useRefetchOnFocus';

import * as cardLabApi from '../api/cardLabApi';

export const cardLabKeys = {
  overview: ['card-lab'],
  details: (userCardId) => ['card-lab', 'details', userCardId],
  transactions: (userCardId) => ['card-lab', 'transactions', userCardId],
};

// The catalog's rules change when a card is reloaded, and a rule can end on any day, so the lab is
// read fresh on every visit rather than trusted from a cache.
export function useCardLab() {
  const query = useQuery({
    queryKey: cardLabKeys.overview,
    queryFn: cardLabApi.fetchCardLab,
    staleTime: 0,
    refetchOnMount: 'always',
  });
  useRefetchOnFocus(query);
  return query;
}

export function useCardDetails(userCardId) {
  return useQuery({
    queryKey: cardLabKeys.details(userCardId),
    queryFn: () => cardLabApi.fetchCardDetails(userCardId),
    enabled: typeof userCardId === 'string' && userCardId.length > 0,
    staleTime: 0,
    refetchOnMount: 'always',
  });
}

// Only mounted while the Transactions tab is open, so the call is made when someone asks to see them.
export function useCardTransactions(userCardId) {
  return useQuery({
    queryKey: cardLabKeys.transactions(userCardId),
    queryFn: () => cardLabApi.fetchCardTransactions(userCardId),
    enabled: typeof userCardId === 'string' && userCardId.length > 0,
    staleTime: 0,
    refetchOnMount: 'always',
  });
}
