// #genai: Turns Best use of points' numbers into a few plain sentences.
//
// One answer per card, said once. The API returns figures, never prose; every rupee and unit here came
// from it. Nothing on this side converts points.
import { formatLongDate } from '@/lib/dates';
import { formatRupeesWhole } from '@/lib/money';

export function formatUnits(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return '—';
  return Math.floor(amount).toLocaleString('en-IN');
}

/** "as Singapore Airlines KrisFlyer miles" / "as United miles, through Marriott Bonvoy". */
export function routePhrase(route) {
  const what = route.unitLabel === 'points' ? `${route.name} points` : `${route.name} ${route.unitLabel}`;
  return route.via ? `as ${what}, through ${route.via.name}` : `as ${what}`;
}

/** The hero of a card: the big number, what it is, and the cash it beats. Null when there is no answer. */
export function hero(card) {
  const best = card.best;
  if (!best) return null;
  const hasBalance = card.balance !== null && best.value !== null;

  const figure = hasBalance ? formatRupeesWhole(best.value) : formatRupeesWhole(best.valuePer1000);
  const label = hasBalance ? routePhrase(best) : `for every 1,000 points, ${routePhrase(best)}`;

  let cash = null;
  if (card.cash) {
    cash = hasBalance && card.cash.value !== null
      ? `${formatRupeesWhole(card.cash.value)} if you take it as cash.`
      : `${formatRupeesWhole(card.cash.valuePer1000)} if you take it as cash.`;
  }
  return { figure, label, cash };
}

/** One short row: a name and a rupee figure (or "No estimate"). */
export function routeRow(route, hasBalance) {
  const value = hasBalance ? route.value : route.valuePer1000;
  return {
    key: `${route.via?.programId ?? 'direct'}-${route.programId}`,
    title: route.name,
    via: route.via ? `through ${route.via.name}` : null,
    value: value === null || value === undefined ? 'No estimate' : formatRupeesWhole(value),
    detail: `1,000 points become ${formatUnits(route.unitsPer1000)} ${route.unitLabel === 'points' ? 'partner points' : route.unitLabel}`,
    muted: value === null || value === undefined,
  };
}

/** The line under a card when hotel routes were checked and none earned a place near the top. */
export function bridgeLine(card) {
  if (!card.bridges || card.bridges.checked === 0) return null;
  const top = card.routes.slice(0, 3);
  if (top.some((route) => route.via)) return null;
  return 'Moving through a hotel first never beats sending straight.';
}

/** "MoneyBack Plus and Amazon Pay" for the cards we have nothing on. */
export function joinNames(names) {
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

export function noDataLine(cards) {
  if (cards.length === 0) return null;
  const noun = cards.length === 1 ? 'this card' : 'these cards';
  return `No transfer partners on file for ${noun}: ${joinNames(cards.map((card) => card.cardName))}.`;
}

/** The one footnote for the screen. */
export function sourcesNote(sources) {
  const parts = [];
  if (sources?.valuesCheckedOn) {
    parts.push(`Values are estimates of what a mile or point is usually worth (One Mile at a Time, at Rs.94 to the dollar, checked ${formatLongDate(sources.valuesCheckedOn)}).`);
  }
  parts.push('Ratios are reported by travel sites, not by the banks. Check your bank’s app before you move points. Transfers cannot be undone.');
  return parts.join(' ');
}
