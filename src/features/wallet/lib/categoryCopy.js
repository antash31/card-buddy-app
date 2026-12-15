// #genai: Wallet Categorisation folded into the Audit — which card to reach for, per kind of spend.
//
// The server's categorisation report (GET /wallet/categorisation) is a many-to-many map built from the
// same allocation as the audit. At the counter the question is one-way — "I'm buying groceries, which
// card?" — so this turns it into one row per category the member actually spends in, biggest first:
// the card that takes most of that spend, and the card that takes over when the first one's cap runs out.
import { formatRupeesWhole } from '@/lib/money';

import { formatPct } from './auditCopy';

function mainCard(bucket) {
  const placed = bucket.cards.filter((card) => card.assignedMonthly > 0);
  if (!placed.length) return null;
  return placed.find((card) => card.role === 'primary') ?? [...placed].sort((a, b) => b.share - a.share)[0];
}

/** Rows for the categories with spend, biggest first. */
export function usageRows(report) {
  return (report?.buckets ?? [])
    .filter((bucket) => bucket.monthly > 0)
    .sort((a, b) => b.monthly - a.monthly)
    .map((bucket) => {
      const main = bucket.noCardEarns ? null : mainCard(bucket);
      const then = main
        ? bucket.cards
            .filter((card) => card.cardId !== main.cardId && card.assignedMonthly > 0)
            .sort((a, b) => b.share - a.share)[0] ?? null
        : null;
      return { id: bucket.id, label: bucket.label, monthly: bucket.monthly, main, then };
    });
}

export function spendText(monthly) {
  return `${formatRupeesWhole(monthly)} a month`;
}

/** "Axis Bank Atlas Credit Card · 5%". */
export function cardText(card) {
  const pct = card.ratePct === null ? null : formatPct(card.ratePct);
  return pct ? `${card.cardName} · ${pct}` : card.cardName;
}

export function thenText(row) {
  if (!row.then) return null;
  return row.main?.capped ? `Then ${cardText(row.then)}, once the first card's cap is used` : `Also ${cardText(row.then)} for part of it`;
}

export const NONE_TEXT = 'No card in your wallet earns on this. Paying another way costs you nothing.';

export function footnote(referenceAmount) {
  return `Rates are what a ${formatRupeesWhole(referenceAmount)} purchase earns. The split follows your audit spend and each card's monthly caps.`;
}
