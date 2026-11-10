/* global jest, test, expect, beforeEach */
// #genai: Renders Best use of points with a fixture, so a missing theme token or a broken prop fails
// here rather than on a device. Network and navigation are stubbed; the components are real.
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { BestPointsScreen } from './BestPointsScreen';

let mockResult;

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
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true }),
  useFocusEffect: jest.fn(),
}));
jest.mock('../hooks/useBestPoints', () => ({ useBestPoints: () => mockResult }));
jest.mock('@/components/motion/Reveal', () => ({ Reveal: ({ children }) => children }));
jest.mock('@/components/motion/PressableScale', () => {
  const { Pressable } = require('react-native');
  return { PressableScale: ({ children, ...props }) => <Pressable {...props}>{children}</Pressable> };
});
jest.mock('@/lib/haptics', () => ({ haptics: { success: jest.fn(), error: jest.fn() }, fireHaptic: jest.fn() }));

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };

function renderScreen() {
  return render(
    <SafeAreaProvider initialMetrics={metrics}>
      <BestPointsScreen />
    </SafeAreaProvider>,
  );
}

const route = (over = {}) => ({
  programId: 'krisflyer',
  name: 'Singapore Airlines KrisFlyer',
  kind: 'airline',
  unitLabel: 'miles',
  via: null,
  unitsPer1000: 1000,
  valuePer1000: 1222,
  units: 60000,
  value: 73320,
  confidence: 'reported',
  sourceRef: 'x',
  checkedOn: '2026-11-10',
  ...over,
});

const routes = [
  route(),
  route({ programId: 'fb', name: 'Air France-KLM Flying Blue', value: 73320 }),
  route({ programId: 'acc', name: 'Accor ALL', unitLabel: 'points', unitsPer1000: 500, valuePer1000: 940, units: 30000, value: 56400 }),
  route({ programId: 'ai', name: 'Air India Maharaja Club', unitLabel: 'points', unitsPer1000: 500, valuePer1000: null, units: 30000, value: null }),
];

beforeEach(() => {
  mockResult = {
    isPending: false,
    error: null,
    refetch: jest.fn(),
    data: {
      sources: { ratiosCheckedOn: '2026-11-10', valuesCheckedOn: '2026-11-10', valueSource: 'x' },
      cards: [
        {
          userCardId: 'u1', cardId: 'c1', bank: 'HDFC', cardName: 'Infinia', network: 'Visa',
          status: 'ok', balance: 60000, cash: { valuePer1000: 500, value: 30000 },
          routes, best: routes[0], bridges: { checked: 6, kept: 0 },
        },
        {
          userCardId: 'u2', cardId: 'c2', bank: 'ICICI', cardName: 'Amazon Pay', network: 'Visa',
          status: 'no_data', balance: null, cash: null, routes: [], best: null, bridges: { checked: 0, kept: 0 },
        },
      ],
    },
  };
});

test('leads with one rupee answer and the cash it beats', () => {
  renderScreen();

  expect(screen.getByText('Best use of your points')).toBeTruthy();
  expect(screen.getAllByText('Rs.73,320').length).toBeGreaterThan(0); // Flying Blue ties KrisFlyer
  expect(screen.getByText('as Singapore Airlines KrisFlyer miles')).toBeTruthy();
  expect(screen.getByText('Rs.30,000 if you take it as cash.')).toBeTruthy();
});

test('shows the next two options, and the rest behind a tap', () => {
  renderScreen();

  expect(screen.getByText('Air France-KLM Flying Blue')).toBeTruthy();
  expect(screen.getByText('Accor ALL')).toBeTruthy();
  expect(screen.queryByText('Air India Maharaja Club')).toBeNull();
  fireEvent.press(screen.getByText('All 4 options'));
  expect(screen.getByText('Air India Maharaja Club')).toBeTruthy();
  expect(screen.getByText('No estimate')).toBeTruthy();
});

test('cards with no data collapse into one line, and hotel routes get one line only when checked', () => {
  renderScreen();
  expect(screen.getByText('No transfer partners on file for this card: Amazon Pay.')).toBeTruthy();
  expect(screen.getByText('Moving through a hotel first never beats sending straight.')).toBeTruthy();
  expect(screen.queryByText(/Have hotel points/)).toBeNull();
});
