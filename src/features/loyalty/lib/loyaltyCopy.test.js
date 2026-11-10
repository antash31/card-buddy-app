/* global test, expect */
// #genai: Loyalty tracker words.
import { becauseLine, eyebrow, groupPrograms, nextLine, parseProgress, progressLabel } from './loyaltyCopy';

const match = { kind: 'match', costNote: 'Free', endsOn: null, program: { name: 'Hilton Honors' }, because: { programName: 'Marriott Bonvoy', tierName: 'Gold Elite' } };
const promo = { kind: 'promo', costNote: null, endsOn: '2026-11-22', program: { name: 'Marriott Bonvoy' }, because: null };

test('the eyebrow says match and cost, or the program and end date', () => {
  expect(eyebrow(match)).toBe('Status match · Free');
  expect(eyebrow({ ...match, costNote: null })).toBe('Status match');
  expect(eyebrow(promo)).toBe('Marriott Bonvoy · ends 22 Nov');
  expect(eyebrow({ ...promo, endsOn: null })).toBe('Marriott Bonvoy');
});

test('the reason names the rank that earned a match, or the program for a promo', () => {
  expect(becauseLine(match)).toBe('Because you’re Marriott Bonvoy Gold Elite.');
  expect(becauseLine(promo)).toBe('For Marriott Bonvoy members.');
});

test('the next-rank line uses progress when known, the requirement when not, and says top rank at the top', () => {
  const next = (over) => ({ next: { name: 'Platinum', requirement: 50, unit: 'nights', toGo: null, ...over } });
  expect(nextLine(next({ toGo: 8 }))).toBe('8 nights to Platinum');
  expect(nextLine(next({ toGo: 1 }))).toBe('1 night to Platinum');
  expect(nextLine(next({ toGo: 0 }))).toBe('You have enough for Platinum. Update your rank when it changes.');
  expect(nextLine(next())).toBe('Platinum at 50 nights a year');
  expect(nextLine(next({ requirement: null, unit: null }))).toBe('Next: Platinum');
  expect(nextLine({ next: null })).toBe('Top rank');
});

test('progress: blank is "not entered", junk is an error', () => {
  expect(parseProgress('')).toEqual({ value: null });
  expect(parseProgress(' 1,200 ')).toEqual({ value: 1200 });
  expect(parseProgress('-3').error).toBeTruthy();
  expect(parseProgress('abc').error).toBeTruthy();
  expect(parseProgress('200000').error).toBeTruthy();
});

test('the progress label comes from the program, and is absent without a unit', () => {
  expect(progressLabel({ qualifyingUnit: 'nights' })).toBe('Nights so far this year');
  expect(progressLabel({ qualifyingUnit: null })).toBeNull();
});

test('programs are grouped hotels first, empty groups dropped', () => {
  expect(groupPrograms([{ kind: 'airline' }, { kind: 'hotel' }]).map((g) => g.label)).toEqual(['Hotels', 'Airlines']);
  expect(groupPrograms([{ kind: 'airline' }]).map((g) => g.label)).toEqual(['Airlines']);
});
