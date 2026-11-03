// #genai: Reads what the wallet tools already know and asks `walletGuide` for the next step.
//
// The three queries are the same ones the tool rows below the guide already run, so React Query
// shares them: the guide costs no extra requests.
//
// Credit and points already refetch when the Card Nest regains focus; the wallet status did not, so
// coming back from a finished audit left the guide (and the locked categorisation row) on the old
// answer. It is refetched on focus here, once, for both.
import { useCallback, useState } from 'react';

import { useRefetchOnFocus } from '@/hooks/useRefetchOnFocus';
import { useCreditHealth } from '@/features/credit-health/hooks/useCreditHealth';
import { usePointsBank } from '@/features/points-bank/hooks/usePointsBank';
import { useWalletStatus } from '@/features/wallet/hooks/useWallet';

import { walletGuide } from '../lib/guide';

/** `undefined` while a query is in flight, `null` if it failed, else the value. */
function answer(query, pick) {
  if (query.data !== undefined) return pick(query.data);
  return query.isError ? null : undefined;
}

export function useWalletGuide(cardCount) {
  const status = useWalletStatus();
  useRefetchOnFocus(status);
  const credit = useCreditHealth();
  const points = usePointsBank();

  // Putting a step off lasts for this session only: the tab stays mounted, and next launch asks again.
  const [skipped, setSkipped] = useState([]);
  const skip = useCallback((id) => setSkipped((ids) => (ids.includes(id) ? ids : [...ids, id])), []);

  const guide = walletGuide({
    cardCount,
    auditDone: answer(status, (data) => data.auditCompleted === true),
    creditCards: answer(credit, (data) => data.cards),
    pointsCards: answer(points, (data) => data.cards),
    skipped,
  });

  return { ...guide, skip };
}
