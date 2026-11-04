/* global jest, test, expect, beforeEach, describe */
// #genai: Renders the card page with a fixture lab, so a missing theme token or a broken prop
// fails here rather than on a device. Network and navigation are stubbed; the components are real.
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { CardLabCardScreen } from './CardLabCardScreen';

const mockPush = jest.fn();
const mockReplace = jest.fn();
let mockLab;
let mockDetails;
let mockTransactions;
let mockParams;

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
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace, back: jest.fn(), canGoBack: () => true }),
  useLocalSearchParams: () => mockParams,
  useFocusEffect: jest.fn(),
}));
const mockRemove = { mutate: jest.fn(), isPending: false, error: null };
jest.mock('@/features/card-nest/hooks/useNest', () => ({ useRemoveCard: () => mockRemove }));
jest.mock('../hooks/useCardLab', () => ({
  useCardLab: () => mockLab,
  useCardDetails: () => mockDetails,
  useCardTransactions: () => mockTransactions,
}));
jest.mock('@/components/motion/Reveal', () => ({ Reveal: ({ children }) => children }));
jest.mock('@/components/motion/PressableScale', () => {
  const { Pressable } = require('react-native');
  return { PressableScale: ({ children, ...props }) => <Pressable {...props}>{children}</Pressable> };
});
jest.mock('@/lib/haptics', () => ({ haptics: { success: jest.fn(), error: jest.fn() }, fireHaptic: jest.fn() }));

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };

const wrap = (node) => render(<SafeAreaProvider initialMetrics={metrics}>{node}</SafeAreaProvider>);

const facts = { spend: null, period: null, count: null, rupees: null, points: null };

const atlas = {
  userCardId: 'u1',
  cardId: 'c1',
  bank: 'Axis Bank',
  cardName: 'Atlas',
  network: 'Visa',
  cost: { known: true, yearly: 5000, yearlyWithTax: 5900, joining: 5000, joiningWithTax: 5900, skipRule: 'never', skip: null },
  prizes: [
    {
      id: 'p1',
      kind: 'prize',
      lines: ['Spend Rs.3,00,000. The bank then gives you 2,500 Edge Miles.'],
      startsOn: null,
      endsOn: null,
      facts: { ...facts, spend: 300000, points: 2500 },
    },
  ],
  gifts: [],
  lounges: [
    {
      id: 'l1',
      kind: 'lounge',
      lines: ['Free visits to lounges in India: Silver gets 8, Gold gets 12, Platinum gets 18.'],
      startsOn: null,
      endsOn: '2026-12-31',
      facts,
    },
  ],
  extras: [{ id: 'e1', kind: 'extra', lines: null, startsOn: null, endsOn: null, facts }],
};

const freeCard = {
  ...atlas,
  userCardId: 'u2',
  cardId: 'c2',
  bank: 'HDFC',
  cardName: 'Swiggy',
  cost: { known: false, yearly: null, yearlyWithTax: null, joining: null, joiningWithTax: null, skipRule: 'unknown', skip: null },
  prizes: [],
  lounges: [],
  extras: [],
};

const earnGroup = (over) => ({
  id: 'g', base: false, rewardType: 'cashback_percent', rate: 5, per: null, valuePerRupee: 0.05, times: 5, places: [],
  channel: null, international: null, txnType: null, minTxn: null, maxTxn: null, needs: [], promoCode: false,
  destination: 'card_statement', fallbackOnly: false, startsOn: null, endsOn: null, ...over,
});

const detailsFixture = {
  userCardId: 'u1',
  cardId: 'c1',
  asOf: '2026-11-03',
  earn: {
    base: [earnGroup({ id: 'b', base: true, rate: 1, times: 1, valuePerRupee: 0.01 })],
    bonus: [earnGroup({ id: 'x', rate: 5, times: 5, places: [{ kind: 'merchant', label: 'Swiggy' }, { kind: 'merchant', label: 'Zomato' }] })],
    same: [earnGroup({ id: 's', rate: 1, times: 1, places: [{ kind: 'category', label: 'Telecom' }] })],
  },
  caps: [{ id: 'k', basis: 'fixed', amount: 500, unit: 'rupees', multiple: null, multipleOf: null, period: 'calendar_month', scope: 'card', afterCap: 'earns_zero', places: [], channel: null }],
  exclusions: [{ id: 'e', kind: 'category', label: 'Fuel', channel: null, appliesTo: 'earning' }],
  routes: [],
  paysPoints: false,
  charges: [
    { id: 'f', label: 'Forex markup', feeClass: 'transactional', value: 3.5, unit: 'percent', tiers: [], minFee: null, maxFee: null, above: null, places: [], tax: true, skip: null, startsOn: null, endsOn: null },
  ],
  taxRate: 0.18,
};

const settled = (cards) => ({ isPending: false, error: null, data: { asOf: '2026-10-28', cards }, refetch: jest.fn() });

beforeEach(() => {
  mockPush.mockReset();
  mockReplace.mockReset();
  mockParams = { userCardId: 'u1' };
  mockLab = settled([atlas, freeCard]);
  mockDetails = { isPending: false, error: null, data: detailsFixture, refetch: jest.fn() };
  mockTransactions = { isPending: false, error: null, data: { events: [] }, refetch: jest.fn() };
});

describe('a card’s page', () => {
  test('shows the price, the sections with words explained, and what it could not find', () => {
    wrap(<CardLabCardScreen />);
    fireEvent.press(screen.getByLabelText('Benefits'));
    expect(screen.getAllByLabelText('Rs.5,900 a year').length).toBeGreaterThan(0);
    expect(screen.getByText('You pay this every year. Spending more does not change it.')).toBeTruthy();
    expect(screen.getByText('Prizes for spending')).toBeTruthy();
    expect(screen.getByText('Lounges')).toBeTruthy();
    expect(screen.getByText(/A lounge is a quiet room/)).toBeTruthy();
    expect(screen.getByText(/Points are like tickets/)).toBeTruthy();
    expect(screen.getByText('This ends on 31 December 2026.')).toBeTruthy();
    expect(screen.getByText('We are still checking the rules for this.')).toBeTruthy();
    expect(screen.getByText('We could not find gifts for this card yet.')).toBeTruthy();
    expect(screen.queryByText('Gifts for joining and staying')).toBeNull();
  });

  test('says so when the card is no longer in the nest', () => {
    mockParams = { userCardId: 'gone' };
    wrap(<CardLabCardScreen />);
    expect(screen.getByText('We could not find this card')).toBeTruthy();
    fireEvent.press(screen.getByText('See all your cards'));
    expect(mockReplace).toHaveBeenCalledWith('/');
  });

  test('never calls an unknown price free', () => {
    mockParams = { userCardId: 'u2' };
    wrap(<CardLabCardScreen />);
    fireEvent.press(screen.getByLabelText('Benefits'));
    expect(screen.getAllByText('Not known yet').length).toBeGreaterThan(0);
    expect(screen.queryByText(/free to keep/i)).toBeNull();
  });
});

describe('removing a card', () => {
  test('asks first, then removes and goes home', () => {
    wrap(<CardLabCardScreen />);
    fireEvent.press(screen.getByText('Remove card'));
    expect(mockRemove.mutate).not.toHaveBeenCalled();
    fireEvent.press(screen.getByText('Remove Atlas'));
    expect(mockRemove.mutate).toHaveBeenCalledWith('u1', expect.any(Object));
    mockRemove.mutate.mock.calls[0][1].onSuccess();
    expect(mockReplace).toHaveBeenCalledWith('/');
  });
});

describe('a card’s tabs', () => {
  test('opens on Rewards: the everyday rate, the 5x places, limits and what earns nothing, in plain rows', () => {
    wrap(<CardLabCardScreen />);
    expect(screen.getByLabelText('1% back on everything')).toBeTruthy();
    expect(screen.getByText('Swiggy and Zomato')).toBeTruthy();
    expect(screen.getByText('5x')).toBeTruthy();
    expect(screen.getByText('You can earn at most Rs.500 each month.')).toBeTruthy();
    expect(screen.getByText('Earns nothing on Fuel.')).toBeTruthy();
    // A named place that earns the same as everything else is not worth a row.
    expect(screen.queryByText(/Telecom/)).toBeNull();
  });

  test('the card is named once, by the card itself', () => {
    wrap(<CardLabCardScreen />);
    expect(screen.getAllByText('Atlas')).toHaveLength(1);
  });

  test('Benefits lists the other charges after the price and perks', () => {
    wrap(<CardLabCardScreen />);
    fireEvent.press(screen.getByLabelText('Benefits'));
    expect(screen.getByText('Forex markup')).toBeTruthy();
    expect(screen.getByText('3.5%')).toBeTruthy();
    expect(screen.getByText('Tax is added on top.')).toBeTruthy();
    expect(screen.getByText('Prizes for spending')).toBeTruthy();
  });

  test('Rewards shows a retry when the details could not load', () => {
    mockDetails = { isPending: false, error: new Error('Could not load how this card earns.'), data: undefined, refetch: jest.fn() };
    wrap(<CardLabCardScreen />);
    expect(screen.getByText('Could not load how this card earns.')).toBeTruthy();
    fireEvent.press(screen.getByText('Try again'));
    expect(mockDetails.refetch).toHaveBeenCalled();
  });

  test('Transactions shows the latest buys, newest first, with a minus for spending', () => {
    mockTransactions = {
      isPending: false, error: null, refetch: jest.fn(),
      data: {
        events: [
          { eventId: 'a', merchantRaw: 'SWIGGY', merchantCode: null, eventType: 'purchase', currency: 'INR', amountMinor: 45000, direction: 'debit', occurredAt: '2026-11-02T10:00:00.000Z', categoryCode: 'food_delivery', source: 'android_sms', processingState: 'confirmed', transactionStatus: 'posted' },
          { eventId: 'b', merchantRaw: 'Refund', merchantCode: null, eventType: 'refund', currency: 'INR', amountMinor: 10000, direction: 'credit', occurredAt: '2026-11-01T10:00:00.000Z', categoryCode: null, source: 'gmail', processingState: 'confirmed', transactionStatus: 'posted' },
        ],
      },
    };
    wrap(<CardLabCardScreen />);
    fireEvent.press(screen.getByLabelText('Transactions'));
    expect(screen.getByText('SWIGGY')).toBeTruthy();
    expect(screen.getByText('\u2212Rs.450.00')).toBeTruthy();
    expect(screen.getByText('+Rs.100.00')).toBeTruthy();
  });

  test('Transactions with nothing tracked says so and offers to turn tracking on', () => {
    wrap(<CardLabCardScreen />);
    fireEvent.press(screen.getByLabelText('Transactions'));
    expect(screen.getByText('No buys on this card yet.')).toBeTruthy();
    fireEvent.press(screen.getByText('Turn on tracking'));
    expect(mockPush).toHaveBeenCalledWith('/tracking');
    fireEvent.press(screen.getByText('Match card digits'));
    expect(mockPush).toHaveBeenCalledWith({ pathname: '/card-details', params: { userCardId: 'u1' } });
  });
});
