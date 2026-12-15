/* global jest, test, expect */
// #genai: The audit's "Use this card for" section renders one row per category with spend, says when no card
// earns, and explains how the rates were worked out.
import { render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { CategoryUsage } from './CategoryUsage';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('@expo-google-fonts/manrope', () => ({
  Manrope_500Medium: 'Manrope_500Medium',
  Manrope_600SemiBold: 'Manrope_600SemiBold',
  Manrope_700Bold: 'Manrope_700Bold',
  Manrope_800ExtraBold: 'Manrope_800ExtraBold',
}));
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async () => null),
  setItemAsync: jest.fn(async () => undefined),
  deleteItemAsync: jest.fn(async () => undefined),
}));

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };
const wrap = (node) => render(<SafeAreaProvider initialMetrics={metrics}>{node}</SafeAreaProvider>);

const card = (over) => ({ cardId: 'x', cardName: 'Card X', bank: 'B', ratePct: 1, assignedMonthly: 0, share: 0, capped: false, role: 'available', ...over });
const report = {
  referenceAmount: 5000,
  buckets: [
    {
      id: 'groceries', label: 'Groceries', monthly: 8000, noCardEarns: false,
      cards: [
        card({ cardId: 'ace', cardName: 'Axis ACE', ratePct: 5, assignedMonthly: 5000, share: 0.625, capped: true, role: 'primary' }),
        card({ cardId: 'mb', cardName: 'MoneyBack Plus', ratePct: 1.5, assignedMonthly: 3000, share: 0.375, role: 'secondary' }),
      ],
    },
    { id: 'upi', label: 'UPI', monthly: 3000, noCardEarns: true, cards: [] },
    { id: 'fuel', label: 'Fuel', monthly: 0, noCardEarns: false, cards: [card({})] },
  ],
};

test('one row per category with spend, with the card to use and the one after its cap', () => {
  wrap(<CategoryUsage report={report} />);
  expect(screen.getByText('Groceries')).toBeTruthy();
  expect(screen.getByText('Axis ACE · 5%')).toBeTruthy();
  expect(screen.getByText("Then MoneyBack Plus · 1.5%, once the first card's cap is used")).toBeTruthy();
  expect(screen.queryByText('Fuel')).toBeNull();
});

test('a category no card earns on says so, and the footnote explains the rates', () => {
  wrap(<CategoryUsage report={report} />);
  expect(screen.getByText('No card in your wallet earns on this. Paying another way costs you nothing.')).toBeTruthy();
  expect(screen.getByText(/Rates are what a Rs\.5,000 purchase earns/)).toBeTruthy();
});

test('nothing renders when no category has spend', () => {
  // Rendered without the safe-area wrapper, which would itself show up in the tree.
  const { toJSON } = render(<CategoryUsage report={{ referenceAmount: 5000, buckets: [] }} />);
  expect(toJSON()).toBeNull();
});
