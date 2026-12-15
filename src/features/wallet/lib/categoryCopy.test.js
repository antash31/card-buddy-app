/* global test, expect */
// #genai: The audit's "Use this card for" rows: only categories with spend, biggest first, the card that takes
// most of it, and the card that takes over after a cap.
import { cardText, footnote, thenText, usageRows } from './categoryCopy';

const card = (over) => ({ cardId: 'x', cardName: 'Card X', bank: 'B', ratePct: 1, assignedMonthly: 0, share: 0, capped: false, role: 'available', ...over });

const report = {
  referenceAmount: 5000,
  buckets: [
    { id: 'fuel', label: 'Fuel', monthly: 0, noCardEarns: false, cards: [card({})] },
    {
      id: 'groceries', label: 'Groceries', monthly: 8000, noCardEarns: false,
      cards: [
        card({ cardId: 'ace', cardName: 'Axis ACE', ratePct: 5, assignedMonthly: 5000, share: 0.625, capped: true, role: 'primary' }),
        card({ cardId: 'mb', cardName: 'MoneyBack Plus', ratePct: 1.5, assignedMonthly: 3000, share: 0.375, role: 'secondary' }),
        card({ cardId: 'idle', cardName: 'Idle Card', ratePct: 0.5 }),
      ],
    },
    { id: 'upi', label: 'UPI', monthly: 3000, noCardEarns: true, cards: [] },
    {
      id: 'dining', label: 'Dining', monthly: 12000, noCardEarns: false,
      cards: [card({ cardId: 'ace', cardName: 'Axis ACE', ratePct: 4, assignedMonthly: 12000, share: 1, role: 'primary' })],
    },
  ],
};

test('only categories with spend, biggest first', () => {
  expect(usageRows(report).map((row) => row.id)).toEqual(['dining', 'groceries', 'upi']);
  expect(usageRows(null)).toEqual([]);
});

test('the main card and the one that takes over after its cap', () => {
  const groceries = usageRows(report).find((row) => row.id === 'groceries');
  expect(groceries.main.cardId).toBe('ace');
  expect(groceries.then.cardId).toBe('mb');
  expect(cardText(groceries.main)).toBe('Axis ACE · 5%');
  expect(thenText(groceries)).toBe("Then MoneyBack Plus · 1.5%, once the first card's cap is used");
});

test('a category no card earns on has no card', () => {
  const upi = usageRows(report).find((row) => row.id === 'upi');
  expect(upi.main).toBeNull();
  expect(thenText(upi)).toBeNull();
});

test('a single card has no second line, and an uncapped split says so plainly', () => {
  const dining = usageRows(report).find((row) => row.id === 'dining');
  expect(thenText(dining)).toBeNull();
  const split = { main: card({ cardName: 'A', capped: false }), then: card({ cardName: 'B', ratePct: 2 }) };
  expect(thenText(split)).toBe('Also B · 2% for part of it');
});

test('a card with no rate shows its name only, and the footnote names the reference purchase', () => {
  expect(cardText(card({ cardName: 'Z', ratePct: null }))).toBe('Z');
  expect(footnote(5000)).toContain('Rs.5,000');
});
