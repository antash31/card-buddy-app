/* global test, expect */
// #genai: The bar is shown on Cards and the four tools, and its curve is a parabola: highest in the
// middle, level at the ends of the centreline, tilting symmetrically.
import { BAR_RISE, BAR_THICKNESS, NAV_ITEMS, activeNavIndex, barGeometry, showsNavBar } from './navItems';

test('shows on Cards and the four tools only', () => {
  for (const path of ['/', '/wallet-audit', '/card-finder', '/credit-health', '/points-bank']) expect(showsNavBar(path)).toBe(true);
  for (const path of ['/profile', '/add-card', '/card-lab-card', '/tracking']) expect(showsNavBar(path)).toBe(false);
});

test('the active item is the open tool, and none on Cards', () => {
  expect(activeNavIndex('/')).toBe(-1);
  expect(activeNavIndex('/credit-health')).toBe(2);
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
  expect(NAV_ITEMS).toHaveLength(4);
});
