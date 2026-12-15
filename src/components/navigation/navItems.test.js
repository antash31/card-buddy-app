/* global test, expect */
// #genai: The bar is shown on Cards and the six tools, and its curve is a parabola: highest in the
// middle, level at the ends of the centreline, tilting symmetrically.
import { BAR_RISE, BAR_THICKNESS, NAV_ITEMS, NOTCH_DEPTH, NOTCH_HALF, activeNavIndex, barGeometry, notchDent, showsNavBar } from './navItems';

test('shows on Cards and the six tools only', () => {
  for (const path of ['/', '/wallet-audit', '/card-finder', '/credit-health', '/points-bank', '/best-points', '/loyalty']) expect(showsNavBar(path)).toBe(true);
  for (const path of ['/profile', '/add-card', '/card-lab-card', '/tracking', '/loyalty-edit']) expect(showsNavBar(path)).toBe(false);
});

test('the active item is the open tool, and none on Cards', () => {
  expect(activeNavIndex('/')).toBe(-1);
  expect(activeNavIndex('/credit-health')).toBe(2);
  expect(activeNavIndex('/best-points')).toBe(4);
  expect(activeNavIndex('/loyalty')).toBe(5);
});

test('the middle is higher than the sides by the rise, and the tilt mirrors', () => {
  const { at, slot } = barGeometry(350, 4);
  const left = at(0);
  const right = at(3);
  const centre = at(1.5);
  expect(centre.y).toBeCloseTo(BAR_THICKNESS / 2, 5);
  expect(left.y).toBeGreaterThan(centre.y);
  expect(left.y).toBeCloseTo(right.y, 5);
  expect(left.y - centre.y).toBeLessThanOrEqual(BAR_RISE);
  expect(left.angle).toBeLessThan(0);
  expect(right.angle).toBeCloseTo(-left.angle, 5);
  expect(centre.angle).toBeCloseTo(0, 5);
  expect(right.x - left.x).toBeCloseTo(slot * 3, 5);
  expect(NAV_ITEMS).toHaveLength(6);
});

test('the top edge point is the centreline point pushed out along the normal', () => {
  const { at } = barGeometry(350, 4);
  const middle = at(1.5);
  expect(middle.topY).toBeCloseTo(middle.y - BAR_THICKNESS / 2, 5);
  const left = at(0);
  expect(left.topX).toBeLessThan(left.x);
});

test('every tool, the side ones too, has its whole notch on the top edge', () => {
  const { at } = barGeometry(366, 4);
  const reach = NOTCH_HALF;
  expect(at(0).topX - reach).toBeGreaterThanOrEqual(BAR_THICKNESS / 2 - 1);
  expect(at(3).topX + reach).toBeLessThanOrEqual(366 - BAR_THICKNESS / 2 + 1);
});

test('the notch is deepest at its centre, gone past its edge, and wide means shallow', () => {
  expect(notchDent(0, 1, 1)).toBeCloseTo(NOTCH_DEPTH, 5);
  expect(notchDent(NOTCH_HALF, 1, 1)).toBe(0);
  expect(notchDent(NOTCH_HALF * 0.9, 1, 1)).toBeLessThan(4);
  expect(notchDent(10, 0, 1)).toBe(0);
  expect(notchDent(NOTCH_HALF, 1, 2)).toBeGreaterThan(0);
});

test('the outline is closed, has both caps, and the notch changes it', () => {
  const { barPath } = barGeometry(350, 4);
  const plain = barPath(100, 0, 1);
  const notched = barPath(100, 1, 1);
  expect(plain.startsWith('M')).toBe(true);
  expect(plain.endsWith('Z')).toBe(true);
  expect(plain.match(/A/g)).toHaveLength(2);
  expect(notched).not.toBe(plain);
});
