/* global jest, test, expect, beforeEach */
// #genai: Home renders the stack and the four tools, and each door goes where it says.
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { CardNestScreen } from './CardNestScreen';

const mockPush = jest.fn();
let mockNest;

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
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock('@/features/profile/components/ProfileCurtain', () => ({ ProfileCurtain: ({ children }) => children }));
jest.mock('../hooks/useNest', () => ({ useMyCards: () => mockNest }));
jest.mock('@/components/motion/Reveal', () => ({ Reveal: ({ children }) => children }));
jest.mock('@/components/motion/PressableScale', () => {
  const { Pressable } = require('react-native');
  return { PressableScale: ({ children, ...props }) => <Pressable {...props}>{children}</Pressable> };
});
jest.mock('@/lib/haptics', () => ({ haptics: { success: jest.fn(), error: jest.fn() }, fireHaptic: jest.fn() }));

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };
const wrap = (node) => render(<SafeAreaProvider initialMetrics={metrics}>{node}</SafeAreaProvider>);

const card = { userCardId: 'u1', cardId: 'c1', bank: 'Axis Bank', cardName: 'Atlas', network: 'Visa' };
const settled = (cards) => ({ isPending: false, isSuccess: true, isRefetching: false, error: null, data: { cards }, refetch: jest.fn() });

beforeEach(() => {
  mockPush.mockReset();
  mockNest = settled([card]);
});

test('shows the title and the add action', () => {
  wrap(<CardNestScreen />);
  expect(screen.getByText('Cards')).toBeTruthy();
  fireEvent.press(screen.getByLabelText('Add a card'));
  expect(mockPush).toHaveBeenCalledWith('/add-card');
});

test('opens a card on its own page', () => {
  wrap(<CardNestScreen />);
  fireEvent.press(screen.getByLabelText('Atlas, Axis Bank. Opens details'));
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/card-lab-card', params: { userCardId: 'u1' } });
});

test('with several cards, the front one opens and the next is offered by name', () => {
  mockNest = settled([card, { ...card, userCardId: 'u2', cardId: 'c2', cardName: 'Magnus' }]);
  wrap(<CardNestScreen />);
  expect(screen.getByLabelText('Your cards, 1 of 2')).toBeTruthy();
  expect(screen.getByLabelText('Magnus, Axis Bank. Bring to front')).toBeTruthy();
  fireEvent.press(screen.getByLabelText('Atlas, Axis Bank. Opens details'));
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/card-lab-card', params: { userCardId: 'u1' } });
});

test('with no cards it offers one thing: add a card', () => {
  mockNest = settled([]);
  wrap(<CardNestScreen />);
  fireEvent.press(screen.getByText('Add a card'));
  expect(mockPush).toHaveBeenCalledWith('/add-card');
});
