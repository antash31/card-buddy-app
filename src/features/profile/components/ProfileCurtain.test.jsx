/* global jest, test, expect */
// #genai: The curtain renders the bead above its children, the account page waits above the screen, and the
// bead is reachable by assistive technology.
import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ProfileCurtain } from './ProfileCurtain';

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
jest.mock('../screens/ProfileScreen', () => {
  const { Text: Label } = require('react-native');
  return { ProfileScreen: () => <Label>account page</Label> };
});

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };

test('shows the screen it covers, the account bead, and the account page above the screen', () => {
  render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ProfileCurtain>
        <Text>cards screen</Text>
      </ProfileCurtain>
    </SafeAreaProvider>,
  );
  expect(screen.getByText('cards screen')).toBeTruthy();
  expect(screen.getByText('account page')).toBeTruthy();
  const bead = screen.getByLabelText('Account');
  expect(bead.props.accessibilityRole).toBe('button');
});
