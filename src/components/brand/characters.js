// #genai: The cast — eight friendly characters people can be, drawn from a handful of parts (see
// `Character`). Pure data, so a person's character can be chosen, stored and tested without drawing.
//
// `hair` is one of: short, bun, long, curly, beanie, quiff. `strap` is a bag strap across the shirt.
export const CHARACTERS = [
  { id: 'noah', label: 'Noah', skin: '#F0C4A0', hair: 'short', hairColor: '#7A4A2B', shirt: '#6E7F86', glasses: true, strap: '#B8652D', bg: ['#D3E0F2', '#AFC4E4'] },
  { id: 'mira', label: 'Mira', skin: '#F3CDB0', hair: 'bun', hairColor: '#2B2320', shirt: '#EE6F5B', blush: true, bg: ['#FFD9D0', '#F9B7AA'] },
  { id: 'kai', label: 'Kai', skin: '#8E5B3C', hair: 'curly', hairColor: '#1F1A18', shirt: '#F2C93A', bg: ['#CDF2E2', '#9EDFC3'] },
  { id: 'june', label: 'June', skin: '#F6D5BD', hair: 'long', hairColor: '#A2492B', shirt: '#7E6AF0', glasses: true, freckles: true, bg: ['#E0D9FF', '#C3B8FA'] },
  { id: 'oli', label: 'Oli', skin: '#D8A777', hair: 'beanie', hairColor: '#3E73EA', shirt: '#4A4E5A', bg: ['#CFE6FF', '#A6CDF7'] },
  { id: 'sana', label: 'Sana', skin: '#B97D56', hair: 'long', hairColor: '#1E1816', shirt: '#38C493', blush: true, bg: ['#FFE2C7', '#F8C49C'] },
  { id: 'theo', label: 'Theo', skin: '#F4CFB2', hair: 'quiff', hairColor: '#D9A93B', shirt: '#2B3A6B', freckles: true, bg: ['#FFF0B8', '#F7DC7A'] },
  { id: 'ravi', label: 'Ravi', skin: '#C68D5F', hair: 'short', hairColor: '#1F1A18', shirt: '#1F9C91', beard: true, bg: ['#D4ECDD', '#B0D8C1'] },
];

export const CHARACTER_IDS = CHARACTERS.map((character) => character.id);

/** The character by id, or null when there is none by that id. */
export function characterById(id) {
  return CHARACTERS.find((character) => character.id === id) ?? null;
}

/**
 * Whoever has not chosen yet still gets a character: one picked from their name, so it is the same
 * every time and the same on every screen.
 */
export function characterFor(name, chosenId) {
  const chosen = characterById(chosenId);
  if (chosen) return chosen;
  let sum = 0;
  for (const char of name ?? '') sum = (sum * 31 + char.charCodeAt(0)) % 9973;
  return CHARACTERS[sum % CHARACTERS.length];
}
