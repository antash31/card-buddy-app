/* global test, expect, describe */
// #genai: Rewards and Charges words: the sentences, held to the same reading list as the rest of Card Lab.
import {
  capLines,
  chargeView,
  conditionLines,
  exclusionLine,
  headlineRate,
  nothingEarnedLine,
  notCountedLine,
  periodWords,
  rateFigure,
  routeView,
  shortRate,
  timesBadge,
} from './rewardsCopy';

const HARD_WORDS = [
  'waiver', 'waive', 'waived', 'milestone', 'surcharge', 'eligible', 'eligibility', 'complimentary',
  'cardholder', 'cardmember', 'primary', 'add-on', 'statement', 'gst', 'realisation', 'issuance',
  'accrue', 'redeem', 'redeemable', 'redemption', 'threshold', 'quarter', 'quarterly', 'anniversary',
  'levied', 'discontinued', 'annual', 'annually', 'tier', 'cashback', 'emi', 'via', 'avail', 'availed',
  'applicable', 'utilise', 'credited', 'cumulative', 'domestic', 'international', 'net',
];

const noHardWords = (lines) => {
  const found = [];
  for (const line of lines) {
    for (const word of line.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/)) {
      if (HARD_WORDS.includes(word)) found.push(`${word} in "${line}"`);
    }
  }
  expect(found).toEqual([]);
};

const group = (over = {}) => ({
  id: 'g',
  base: false,
  rewardType: 'cashback_percent',
  rate: 5,
  per: null,
  valuePerRupee: 0.05,
  times: 5,
  places: [],
  channel: null,
  international: null,
  txnType: null,
  minTxn: null,
  maxTxn: null,
  needs: [],
  promoCode: false,
  destination: 'card_statement',
  fallbackOnly: false,
  startsOn: null,
  endsOn: null,
  ...over,
});

describe('rateFigure and timesBadge', () => {
  test('percent back reads as a percent', () => {
    expect(rateFigure(group({ rate: 1.5 }))).toEqual({ figure: '1.5%', unit: 'back' });
  });

  test('points say how many rupees they are for', () => {
    expect(rateFigure(group({ rewardType: 'points_per_unit', rate: 5, per: 150 }))).toEqual({
      figure: '5',
      unit: 'points for every Rs.150',
    });
    expect(rateFigure(group({ rewardType: 'points_per_unit', rate: 1, per: 100 })).unit).toBe('point for every Rs.100');
  });

  test('a multiple shows only when it is meaningfully more than everyday', () => {
    expect(timesBadge(group({ times: 10 }))).toBe('10x');
    expect(timesBadge(group({ times: 3.5 }))).toBe('3.5x');
    expect(timesBadge(group({ times: 1 }))).toBeNull();
    expect(timesBadge(group({ times: null }))).toBeNull();
  });
});

describe('conditionLines', () => {
  test('says where, how much and what you must do, in plain words', () => {
    const lines = conditionLines(
      group({
        channel: 'Google Pay app',
        international: false,
        minTxn: 500,
        maxTxn: 5000,
        needs: ['Pays with Google Pay on an Android phone', 'Not: Amazon Prime membership'],
        promoCode: true,
        fallbackOnly: true,
      }),
    );
    expect(lines).toContain('Only when you pay through Google Pay app.');
    expect(lines).toContain('Only on buys made in India.');
    expect(lines).toContain('Only on buys from Rs.500 to Rs.5,000.');
    expect(lines).toContain('Only if this is true: Pays with Google Pay on an Android phone.');
    expect(lines).toContain('Only if this is not true: Amazon Prime membership.');
    noHardWords(lines);
  });
});

describe('capLines', () => {
  test('a fixed limit in points, with what happens after', () => {
    const lines = capLines({
      basis: 'fixed', amount: 2400, unit: 'points', multiple: null, multipleOf: null, period: 'statement_cycle',
      scope: 'per_category', afterCap: 'earns_zero', places: [{ kind: 'category', label: 'Fuel' }], channel: null,
    });
    expect(lines[0]).toBe('You can earn at most 2,400 points on Fuel in each bill month.');
    expect(lines).toContain('After that you earn nothing more.');
    noHardWords(lines);
  });

  test('a limit that is a multiple of the everyday reward', () => {
    const lines = capLines({
      basis: 'multiple', amount: null, unit: 'rupees', multiple: 2, multipleOf: 'reward', period: 'statement_cycle',
      scope: 'per_partner', afterCap: 'falls_back_to_base', places: [], channel: null,
    });
    expect(lines[0]).toBe('You can earn at most 2 times the everyday reward you earn in each bill month.');
    noHardWords(lines);
  });

  test('a limit with no amount says so rather than inventing one', () => {
    const lines = capLines({
      basis: 'fixed', amount: null, unit: null, multiple: null, multipleOf: null, period: 'year',
      scope: 'card', afterCap: 'not_stated', places: [], channel: null,
    });
    expect(lines[0]).toContain('The bank did not say how much.');
  });
});

describe('exclusionLine, routeView, periodWords', () => {
  test('say what earns nothing and through which channel', () => {
    expect(exclusionLine({ label: 'Education', channel: 'Third-party app', appliesTo: 'earning' })).toBe(
      'Education, when you pay through Third-party app',
    );
    expect(exclusionLine({ label: 'Rent', channel: null, appliesTo: 'both' })).toContain('does not count toward skipping');
    noHardWords([exclusionLine({ label: 'Rent', channel: null, appliesTo: 'both' })]);
  });

  test('a route says what a point is worth, with "up to" for a ceiling', () => {
    const view = routeView({
      id: 'r', destination: 'travel_booking', pointValue: 1, valueIsCeiling: true, isDefault: false,
      minPoints: 500, fee: 99, coveragePct: 70, monthlyCapPoints: null, expiryMonths: 36,
    });
    expect(view.value).toBe('Up to 1 point = Rs.1');
    expect(view.lines).toEqual([
      'You need at least 500 points.',
      'The bank charges Rs.99 each time.',
      'Points can pay for up to 70% of a buy.',
      'Points end after 36 months.',
    ]);
    noHardWords([view.title, view.value, ...view.lines]);
  });

  test('periods are in plain words', () => {
    expect(periodWords('quarter')).toBe('in each 3-month block');
    expect(periodWords('nonsense')).toBe('');
  });
});

describe('chargeView', () => {
  const charge = (over = {}) => ({
    id: 'c', label: 'Forex markup', feeClass: 'transactional', value: 3.5, unit: 'percent', tiers: [], minFee: null,
    maxFee: null, above: null, places: [], tax: true, skip: null, startsOn: null, endsOn: null, ...over,
  });

  test('a percent charge with tax', () => {
    const view = chargeView(charge());
    expect(view.amount).toBe('3.5%');
    expect(view.lines).toEqual(['Tax is added on top.']);
  });

  test('bands are one line each', () => {
    const view = chargeView(
      charge({
        value: null,
        tiers: [
          { from: 0, to: 500, value: 100, unit: 'flat_rupees' },
          { from: 500, to: null, value: 750, unit: 'flat_rupees' },
        ],
        tax: false,
      }),
    );
    expect(view.amount).toBeNull();
    expect(view.lines).toEqual(['Rs.0 to Rs.500: Rs.100', 'Rs.500 and above: Rs.750']);
  });

  test('the sentences around a charge avoid the hard words', () => {
    const view = chargeView(
      charge({ minFee: 100, maxFee: 1000, above: 10000, places: ['Fuel'], skip: { spend: 400000, period: 'year' } }),
    );
    noHardWords(view.lines);
  });
});

describe('the short lines of the plain page', () => {
  const points = { rewardType: 'points_per_unit', rate: 5, per: 100 };

  test('a rate is one short phrase, and a shorter one for the right-hand side', () => {
    expect(headlineRate({ rewardType: 'points_per_unit', rate: 2, per: 100 })).toBe('2 points per Rs.100');
    expect(headlineRate({ rewardType: 'points_per_unit', rate: 1, per: 150 })).toBe('1 point per Rs.150');
    expect(headlineRate({ rewardType: 'cashback_percent', rate: 5 })).toBe('5% back');
    expect(shortRate(points)).toBe('5 per Rs.100');
    expect(shortRate({ rewardType: 'cashback_percent', rate: 1.5 })).toBe('1.5% back');
  });

  test('what earns nothing is one line, without repeats, and long lists are cut', () => {
    const one = (label, appliesTo = 'earning') => ({ id: label, label, channel: null, appliesTo });
    expect(nothingEarnedLine([])).toBeNull();
    expect(nothingEarnedLine([one('Rent'), one('Fuel'), one('Rent')])).toBe('Earns nothing on Rent and Fuel.');
    expect(nothingEarnedLine([one('Rent', 'fee_waiver')])).toBeNull();
    const many = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((label) => one(label));
    expect(nothingEarnedLine(many)).toBe('Earns nothing on A, B, C, D, E, F and 2 more.');
  });

  test('what does not count toward the yearly price is its own line', () => {
    const waiver = [{ id: 'r', label: 'Rent', channel: null, appliesTo: 'fee_waiver' }];
    expect(notCountedLine(waiver)).toBe('These do not count toward skipping the yearly price: Rent.');
    expect(notCountedLine([{ id: 'x', label: 'Fuel', channel: null, appliesTo: 'earning' }])).toBeNull();
    noHardWords([headlineRate(points), nothingEarnedLine([{ id: 'x', label: 'Fuel', channel: null, appliesTo: 'earning' }]), notCountedLine(waiver)]);
  });
});
