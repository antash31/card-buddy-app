// #genai: Every word the Rewards and Charges tabs show that the API does not send.
//
// Same reading level as the rest of Card Lab: short sentences and no money words ("cashback",
// "statement", "redeem", "international"…). The API sends codes and numbers plus the catalog's own
// names for shops and kinds of spend; this file turns them into sentences. The "Other charges" list
// is the one exception: each charge keeps the bank's own name for it, because those names are the
// words on the bank's papers, but every sentence around them is written here.
import { formatRupeesWhole } from '@/lib/money';

const rupees = (value) => formatRupeesWhole(value);

/** 5 → "5", 1.5 → "1.5", 2.0 → "2". */
function plainNumber(value) {
  return Number(value).toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

function joinWords(words) {
  if (words.length <= 1) return words.join('');
  return `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
}

/** How long a limit or a charge lasts: "in each bill month". */
export function periodWords(period) {
  switch (period) {
    case 'statement_cycle':
    case 'statement_month':
      return 'in each bill month';
    case 'calendar_month':
    case 'month':
      return 'each month';
    case 'quarter':
    case 'calendar_quarter':
      return 'in each 3-month block';
    case 'year':
    case 'calendar_year':
    case 'anniversary_year':
    case 'card_year':
      return 'each year';
    default:
      return '';
  }
}

const DESTINATIONS = {
  card_statement: 'Taken off your card bill',
  points_balance: 'Added to your points',
  amazon_pay_balance: 'Added to your Amazon Pay money',
  partner_wallet: 'Added to a partner wallet',
  bank_account: 'Sent to your bank account',
  voucher: 'Swapped for gift vouchers',
  travel_booking: 'Used on trips you book',
  airmiles: 'Swapped for air miles',
};

export function destinationWords(destination) {
  return DESTINATIONS[destination] ?? 'Added to your account';
}

/** The big figure and the small words that go with it: "5%" + "back", "10" + "points for every Rs.150". */
export function rateFigure(group) {
  if (group.rewardType === 'points_per_unit') {
    const points = plainNumber(group.rate);
    const unit = group.per ? ` for every ${rupees(group.per)}` : '';
    return { figure: points, unit: `${Number(group.rate) === 1 ? 'point' : 'points'}${unit}` };
  }
  return { figure: `${plainNumber(group.rate)}%`, unit: 'back' };
}

/** The rate as one short phrase: "2 points per Rs.100", "5% back". */
export function headlineRate(group) {
  if (group.rewardType === 'points_per_unit') {
    const points = plainNumber(group.rate);
    return `${points} ${Number(group.rate) === 1 ? 'point' : 'points'}${group.per ? ` per ${rupees(group.per)}` : ''}`;
  }
  return `${plainNumber(group.rate)}% back`;
}

/** The same, shorter, for the right-hand side of a row: "5 per Rs.100", "5% back". */
export function shortRate(group) {
  if (group.rewardType === 'points_per_unit') return `${plainNumber(group.rate)}${group.per ? ` per ${rupees(group.per)}` : ''}`;
  return `${plainNumber(group.rate)}% back`;
}

/** "10x" for ten times the everyday rate, null when it is not meaningfully more. */
export function timesBadge(group) {
  if (!group.times || group.times < 1.1) return null;
  const times = group.times >= 10 ? Math.round(group.times) : Math.round(group.times * 10) / 10;
  return `${plainNumber(times)}x`;
}

/** Where a rule applies: "Swiggy, Zomato and Ola". */
export function placesWords(places) {
  return joinWords(places.map((place) => place.label));
}

const TXN_TYPES = {
  balance_transfer: 'balance transfers',
  card_fee: 'card fees',
  cash_advance: 'cash taken out',
  emi: 'payments split into smaller bills',
  interest: 'interest',
  refund: 'refunds',
  repayment: 'paying your card bill',
  reversal: 'reversed payments',
};

/** The small print under a rate: where, how much, and what you have to do. */
export function conditionLines(group) {
  const lines = [];
  if (group.channel) lines.push(`Only when you pay through ${group.channel}.`);
  if (group.international === true) lines.push('Only on buys made outside India.');
  if (group.international === false) lines.push('Only on buys made in India.');
  if (group.txnType) lines.push(`For ${TXN_TYPES[group.txnType] ?? group.txnType.replace(/_/g, ' ')}.`);
  if (group.minTxn && group.maxTxn) lines.push(`Only on buys from ${rupees(group.minTxn)} to ${rupees(group.maxTxn)}.`);
  else if (group.minTxn) lines.push(`Only on buys of ${rupees(group.minTxn)} or more.`);
  else if (group.maxTxn) lines.push(`Only on buys up to ${rupees(group.maxTxn)}.`);
  for (const need of group.needs) lines.push(need.startsWith('Not: ') ? `Only if this is not true: ${need.slice(5)}.` : `Only if this is true: ${need}.`);
  if (group.promoCode) lines.push('You need to use a promo code.');
  if (group.fallbackOnly) lines.push('You get this only after a limit on a better rate has run out.');
  return lines;
}

/** A start or end date, only when the catalog gives one. */
export function dateLines(group, formatDate) {
  const lines = [];
  if (group.startsOn) lines.push(`This starts on ${formatDate(group.startsOn)}.`);
  if (group.endsOn) lines.push(`This ends on ${formatDate(group.endsOn)}.`);
  return lines;
}

const AFTER_CAP = {
  earns_zero: 'After that you earn nothing more.',
  falls_back_to_base: 'After that you earn the everyday rate.',
  falls_back_to_rule: 'After that a lower rate is used.',
};

const CAP_SCOPE = {
  combined_pool: 'This limit is shared by all the rewards on the card.',
  per_partner: 'Each shop has its own limit.',
  per_category: 'Each kind of spend has its own limit.',
};

/** One limit on what you can earn, as sentences. */
export function capLines(cap) {
  const lines = [];
  const when = periodWords(cap.period);
  const where = cap.places.length ? ` on ${placesWords(cap.places)}` : cap.channel ? ` through ${cap.channel}` : '';

  if (cap.basis === 'fixed' && cap.amount !== null) {
    const amount = cap.unit === 'points' ? `${plainNumber(cap.amount)} points` : rupees(cap.amount);
    lines.push(`You can earn at most ${amount}${where}${when ? ` ${when}` : ''}.`);
  } else if (cap.multiple !== null) {
    const times = plainNumber(cap.multiple);
    const base = cap.multipleOf === 'spend' ? 'what you spend' : 'the everyday reward you earn';
    lines.push(`You can earn at most ${times} ${Number(cap.multiple) === 1 ? 'time' : 'times'} ${base}${where}${when ? ` ${when}` : ''}.`);
  } else {
    lines.push(`There is a limit on what you can earn${where}${when ? ` ${when}` : ''}. The bank did not say how much.`);
  }

  if (CAP_SCOPE[cap.scope]) lines.push(CAP_SCOPE[cap.scope]);
  if (AFTER_CAP[cap.afterCap]) lines.push(AFTER_CAP[cap.afterCap]);
  return lines;
}

/** One thing that earns nothing: "Fuel", "Education, when you pay through a third-party app". */
export function exclusionLine(exclusion) {
  const through = exclusion.channel ? `, when you pay through ${exclusion.channel}` : '';
  const base = `${exclusion.label}${through}`;
  if (exclusion.appliesTo === 'fee_waiver') return `${base} (does not count toward skipping the yearly price)`;
  if (exclusion.appliesTo === 'both') return `${base} (earns nothing and does not count toward skipping the yearly price)`;
  return base;
}

const MAX_LISTED = 6;

/** Everything that earns nothing, as one line: "Rent, Fuel and Wallets". Null when there is nothing. */
export function nothingEarnedLine(exclusions) {
  const labels = [...new Set(exclusions.filter((each) => each.appliesTo !== 'fee_waiver').map((each) => exclusionLine({ ...each, appliesTo: 'earning' })))];
  if (labels.length === 0) return null;
  const shown = labels.slice(0, MAX_LISTED);
  const more = labels.length - shown.length;
  return `Earns nothing on ${joinWords(more > 0 ? [...shown, `${more} more`] : shown)}.`;
}

/** What does not count toward skipping the yearly price. Null when there is nothing. */
export function notCountedLine(exclusions) {
  const labels = [...new Set(exclusions.filter((each) => each.appliesTo === 'fee_waiver' || each.appliesTo === 'both').map((each) => `${each.label}${each.channel ? `, when you pay through ${each.channel}` : ''}`))];
  if (labels.length === 0) return null;
  return `These do not count toward skipping the yearly price: ${joinWords(labels.slice(0, MAX_LISTED))}.`;
}

/** What one point is worth on a route: "1 point = Rs.0.30" or "Up to 1 point = Rs.1". */
export function pointValueLine(route) {
  if (route.pointValue === null) return 'The bank did not say what a point is worth here.';
  const value = Number(route.pointValue).toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: route.pointValue < 1 ? 2 : 0 });
  return `${route.valueIsCeiling ? 'Up to 1 point' : '1 point'} = Rs.${value}`;
}

export function routeView(route) {
  const rest = [];
  if (route.minPoints) rest.push(`You need at least ${plainNumber(route.minPoints)} points.`);
  if (route.fee) rest.push(`The bank charges ${rupees(route.fee)} each time.`);
  if (route.coveragePct && route.coveragePct < 100) rest.push(`Points can pay for up to ${plainNumber(route.coveragePct)}% of a buy.`);
  if (route.monthlyCapPoints) rest.push(`You can use up to ${plainNumber(route.monthlyCapPoints)} points each month.`);
  if (route.expiryMonths) rest.push(`Points end after ${route.expiryMonths} months.`);
  return {
    id: route.id,
    title: destinationWords(route.destination),
    isDefault: route.isDefault,
    value: pointValueLine(route),
    lines: rest,
  };
}

const UNIT_WORDS = {
  percent: (value) => `${plainNumber(value)}%`,
  flat_rupees: (value) => rupees(value),
  percent_of_mpd: (value) => `${plainNumber(value)}% of the smallest amount due`,
  percent_of_tad: (value) => `${plainNumber(value)}% of the total amount due`,
};

function amountWords(value, unit) {
  if (value === null || value === undefined) return null;
  return (UNIT_WORDS[unit] ?? ((v) => plainNumber(v)))(value);
}

const CHARGE_CLASS = {
  recurring: 'Charges that come back',
  transactional: 'Charges when you use the card',
  service: 'Charges for bank services',
  penalty: 'Charges for paying late or going over',
};

export const CHARGE_CLASS_ORDER = ['recurring', 'transactional', 'service', 'penalty'];

export function chargeClassTitle(feeClass) {
  return CHARGE_CLASS[feeClass] ?? CHARGE_CLASS.service;
}

/** One charge: the bank's name for it, what it is, and when it applies. */
export function chargeView(charge) {
  const lines = [];
  let amount = amountWords(charge.value, charge.unit);

  if (charge.tiers.length) {
    amount = null;
    for (const tier of charge.tiers) {
      const band = tier.to === null ? `${rupees(tier.from)} and above` : `${rupees(tier.from)} to ${rupees(tier.to)}`;
      lines.push(`${band}: ${amountWords(tier.value, tier.unit)}`);
    }
  }

  if (charge.minFee) lines.push(`At least ${rupees(charge.minFee)}.`);
  if (charge.maxFee) lines.push(`At most ${rupees(charge.maxFee)}.`);
  if (charge.above) lines.push(`Starts above ${rupees(charge.above)}.`);
  if (charge.places.length) lines.push(`Applies to ${joinWords(charge.places)}.`);
  if (charge.skip) lines.push(`You do not pay this if you spend ${rupees(charge.skip.spend)}${periodWords(charge.skip.period) ? ` ${periodWords(charge.skip.period)}` : ''}.`);
  if (charge.tax) lines.push('Tax is added on top.');
  if (charge.startsOn) lines.push('This starts later.');

  return { id: charge.id, label: charge.label, amount, lines };
}

export const REWARDS_EMPTY = 'We do not have how this card earns yet. We are still checking the bank’s papers.';
export const CHARGES_NOTE = 'These names are the bank’s own words. The numbers come from the bank’s papers, and banks can change them.';
export const EARN_NOTE = 'Rates come from the bank’s own papers. Banks can change them.';

export const TRANSACTIONS_EMPTY = 'No buys on this card yet.';
