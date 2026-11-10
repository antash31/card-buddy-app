/* global test, expect */
// #genai: Best use of points copy. Every figure must be the API's, and the answer must be said once.
import { bridgeLine, hero, noDataLine, routePhrase, routeRow, sourcesNote } from './bestPointsCopy';

const route = (over = {}) => ({
  programId: 'kf',
  name: 'Singapore Airlines KrisFlyer',
  unitLabel: 'miles',
  via: null,
  unitsPer1000: 1000,
  valuePer1000: 1222,
  units: 60000,
  value: 73320,
  ...over,
});

const card = (over = {}) => ({
  status: 'ok',
  cardName: 'Infinia',
  balance: 60000,
  cash: { valuePer1000: 500, value: 30000 },
  best: route(),
  routes: [route()],
  bridges: { checked: 0, kept: 0 },
  ...over,
});

test('the hero is the balance in rupees, what it becomes, and the cash it beats', () => {
  expect(hero(card())).toEqual({
    figure: 'Rs.73,320',
    label: 'as Singapore Airlines KrisFlyer miles',
    cash: 'Rs.30,000 if you take it as cash.',
  });
});

test('without a balance the hero is per 1,000 points', () => {
  const answer = hero(card({ balance: null, best: route({ units: null, value: null }), cash: { valuePer1000: 500, value: null } }));
  expect(answer.figure).toBe('Rs.1,222');
  expect(answer.label).toBe('for every 1,000 points, as Singapore Airlines KrisFlyer miles');
  expect(answer.cash).toBe('Rs.500 if you take it as cash.');
});

test('no hero without a valued answer', () => {
  expect(hero(card({ best: null }))).toBeNull();
});

test('a hotel route names the hotel, and partner points say whose they are', () => {
  expect(routePhrase(route({ name: 'United MileagePlus', via: { programId: 'ma', name: 'Marriott Bonvoy' } }))).toBe(
    'as United MileagePlus miles, through Marriott Bonvoy',
  );
  expect(routePhrase(route({ name: 'Accor ALL', unitLabel: 'points' }))).toBe('as Accor ALL points');
});

test('rows show rupees, or "No estimate" when the program has none', () => {
  expect(routeRow(route(), true)).toMatchObject({ value: 'Rs.73,320', detail: '1,000 points become 1,000 miles', muted: false });
  expect(routeRow(route({ valuePer1000: null, value: null }), true)).toMatchObject({ value: 'No estimate', muted: true });
  expect(routeRow(route({ via: { programId: 'ma', name: 'Marriott Bonvoy' } }), false)).toMatchObject({ value: 'Rs.1,222', via: 'through Marriott Bonvoy' });
});

test('the hotel line appears only when hotel routes were checked and none reached the top three', () => {
  expect(bridgeLine(card())).toBeNull();
  expect(bridgeLine(card({ bridges: { checked: 4, kept: 0 } }))).toMatch(/never beats sending straight/);
  expect(bridgeLine(card({ bridges: { checked: 4, kept: 1 }, routes: [route({ via: { programId: 'ma', name: 'M' } })] }))).toBeNull();
});

test('cards without data are named once', () => {
  expect(noDataLine([])).toBeNull();
  expect(noDataLine([{ cardName: 'Amazon Pay' }])).toBe('No transfer partners on file for this card: Amazon Pay.');
  expect(noDataLine([{ cardName: 'A' }, { cardName: 'B' }, { cardName: 'C' }])).toBe('No transfer partners on file for these cards: A, B and C.');
});

test('the footnote names the value source and warns transfers are final', () => {
  const note = sourcesNote({ valuesCheckedOn: '2026-11-10', valueSource: 'x', ratiosCheckedOn: '2026-11-10' });
  expect(note).toMatch(/One Mile at a Time/);
  expect(note).toMatch(/10 November 2026/);
  expect(note).toMatch(/cannot be undone/);
});
