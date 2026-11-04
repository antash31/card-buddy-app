/* global jest, test, expect, beforeEach */
// #genai: The account card shows who you are, your wallet in numbers, and the buttons that matter.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useAuthStore } from '@/store/authStore';
import { useSettingsStore } from '@/store/settingsStore';

import { ProfileScreen } from './ProfileScreen';

const mockPush = jest.fn();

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
jest.mock('@/features/card-nest/hooks/useNest', () => ({
  useMyCards: () => ({
    data: {
      cards: [
        { userCardId: 'a', bank: 'Axis Bank', network: 'Visa' },
        { userCardId: 'b', bank: 'Axis Bank', network: 'Visa' },
        { userCardId: 'c', bank: 'HDFC', network: 'Mastercard' },
      ],
    },
  }),
}));
jest.mock('@/components/motion/Reveal', () => ({ Reveal: ({ children }) => children }));
jest.mock('@/components/motion/PressableScale', () => {
  const { Pressable } = require('react-native');
  return { PressableScale: ({ children, ...props }) => <Pressable {...props}>{children}</Pressable> };
});
jest.mock('@/lib/haptics', () => ({ haptics: { success: jest.fn(), error: jest.fn() }, fireHaptic: jest.fn() }));

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };
const onClose = jest.fn();

const wrap = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <SafeAreaProvider initialMetrics={metrics}>
        <ProfileScreen onClose={onClose} />
      </SafeAreaProvider>
    </QueryClientProvider>,
  );

beforeEach(() => {
  mockPush.mockReset();
  onClose.mockReset();
  useAuthStore.setState({ profile: { fullName: 'Noah Thompson' }, user: { email: 'noah@example.com' } });
  useSettingsStore.setState({ themePreference: 'system', profileLook: 'banner', profileGradient: 'meadow' });
});

test('shows the name, email and wallet numbers', () => {
  wrap();
  expect(screen.getByText('Noah Thompson')).toBeTruthy();
  expect(screen.getByText('noah@example.com')).toBeTruthy();
  expect(screen.getByLabelText('3 Cards')).toBeTruthy();
  expect(screen.getByLabelText('2 Banks')).toBeTruthy();
  expect(screen.getByLabelText('2 Networks')).toBeTruthy();
});

test('tracking puts the curtain away, then opens', () => {
  wrap();
  fireEvent.press(screen.getByLabelText('Tracking'));
  expect(onClose).toHaveBeenCalled();
  expect(mockPush).toHaveBeenCalledWith('/tracking');
});

test('the theme button cycles system, light, dark', () => {
  wrap();
  fireEvent.press(screen.getByLabelText('System theme'));
  expect(useSettingsStore.getState().themePreference).toBe('light');
});

test('the look and the gradient can be changed', () => {
  wrap();
  expect(screen.queryByLabelText('Dusk')).toBeNull();
  fireEvent.press(screen.getByLabelText('Customize'));
  fireEvent.press(screen.getByLabelText('Full look'));
  expect(useSettingsStore.getState().profileLook).toBe('full');
  fireEvent.press(screen.getByLabelText('Dusk'));
  expect(useSettingsStore.getState().profileGradient).toBe('dusk');
  expect(screen.getByLabelText('Done customizing')).toBeTruthy();
});
