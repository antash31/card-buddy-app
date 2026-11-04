/* global test, expect */
import { DEFAULT_GRADIENT, GRADIENTS, LOOKS, gradientById, isLook } from './gradients';

test('every gradient has four colours and a readable ink, and ids are unique', () => {
  expect(GRADIENTS.length).toBeGreaterThanOrEqual(5);
  expect(new Set(GRADIENTS.map((g) => g.id)).size).toBe(GRADIENTS.length);
  for (const gradient of GRADIENTS) {
    expect(gradient.colors).toHaveLength(4);
    expect(['light', 'dark']).toContain(gradient.ink);
  }
  expect(gradientById(DEFAULT_GRADIENT)).toBeTruthy();
});

test('looks and unknown ids are told apart', () => {
  expect(LOOKS.map((look) => look.id)).toEqual(['banner', 'full']);
  expect(isLook('full')).toBe(true);
  expect(isLook('nope')).toBe(false);
  expect(gradientById('nope')).toBeNull();
});
