/* global jest, test, expect, beforeEach */
// #genai: The bar offers the six tools; from Cards a tool is pushed, between tools it replaces.
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { NavBar } from './NavBar';

const mockPush = jest.fn();
const mockReplace = jest.fn();
let mockPath;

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
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
  usePathname: () => mockPath,
}));
jest.mock('@/components/motion/PressableScale', () => {
  const { Pressable } = require('react-native');
  return { PressableScale: ({ children, ...props }) => <Pressable {...props}>{children}</Pressable> };
});
jest.mock('@/lib/haptics', () => ({ haptics: { success: jest.fn(), error: jest.fn() }, fireHaptic: jest.fn() }));

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };
const wrap = () => render(<SafeAreaProvider initialMetrics={metrics}><NavBar /></SafeAreaProvider>);

beforeEach(() => {
  mockPush.mockReset();
  mockReplace.mockReset();
  mockPath = '/';
});

test('offers the six tools and marks none on Cards', () => {
  wrap();
  for (const label of ['Audit', 'Finder', 'Credit', 'Points', 'Send', 'Ranks']) {
    expect(screen.getByLabelText(label).props.accessibilityState).toEqual({ selected: false });
  }
});

test('from Cards a tool is pushed', () => {
  wrap();
  fireEvent.press(screen.getByLabelText('Finder'));
  expect(mockPush).toHaveBeenCalledWith('/card-finder');
});

test('between tools it replaces, and the open tool is selected and inert', () => {
  mockPath = '/credit-health';
  wrap();
  expect(screen.getByLabelText('Credit').props.accessibilityState).toEqual({ selected: true });
  fireEvent.press(screen.getByLabelText('Credit'));
  expect(mockReplace).not.toHaveBeenCalled();
  fireEvent.press(screen.getByLabelText('Points'));
  expect(mockReplace).toHaveBeenCalledWith('/points-bank');
  expect(mockPush).not.toHaveBeenCalled();
});

test('the two newest tools open where to send points and the ranks', () => {
  wrap();
  fireEvent.press(screen.getByLabelText('Send'));
  expect(mockPush).toHaveBeenCalledWith('/best-points');
  mockPush.mockReset();
  fireEvent.press(screen.getByLabelText('Ranks'));
  expect(mockPush).toHaveBeenCalledWith('/loyalty');
});
