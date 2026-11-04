/* global test, expect */
// #genai: Everyone gets a character, always the same one, and a chosen character wins.
import { CHARACTERS, CHARACTER_IDS, characterById, characterFor } from './characters';

test('there are eight, each with a unique id and a two-colour sky', () => {
  expect(CHARACTERS).toHaveLength(8);
  expect(new Set(CHARACTER_IDS).size).toBe(8);
  for (const character of CHARACTERS) expect(character.bg).toHaveLength(2);
});

test('a chosen character wins; otherwise the name picks one, the same every time', () => {
  expect(characterFor('Antash Shrivastava', 'kai').id).toBe('kai');
  const first = characterFor('Antash Shrivastava', null);
  expect(first).toBe(characterFor('Antash Shrivastava', undefined));
  expect(characterById(first.id)).toBe(first);
  expect(characterFor(undefined, 'nobody')).toBeTruthy();
});
