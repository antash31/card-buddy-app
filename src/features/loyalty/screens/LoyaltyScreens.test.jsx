/* global jest, test, expect, beforeEach */
// #genai: Renders the Loyalty tracker screens with fixtures. Network and navigation are stubbed.
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Linking } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { LoyaltyScreen } from './LoyaltyScreen';
import { MembershipEditScreen } from './MembershipEditScreen';

let mockLoyalty;
let mockParams;
const mockSave = jest.fn();
const mockRemove = jest.fn();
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
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, replace: jest.fn(), back: jest.fn(), canGoBack: () => true }),
  useLocalSearchParams: () => mockParams,
  useFocusEffect: jest.fn(),
}));
jest.mock('../hooks/useLoyalty', () => ({
  useLoyalty: () => mockLoyalty,
  useSaveMembership: () => ({ mutate: mockSave, isPending: false, error: null }),
  useRemoveMembership: () => ({ mutate: mockRemove, isPending: false, error: null }),
}));
jest.mock('@/components/motion/Reveal', () => ({ Reveal: ({ children }) => children }));
jest.mock('@/components/motion/PressableScale', () => {
  const { Pressable } = require('react-native');
  return { PressableScale: ({ children, ...props }) => <Pressable {...props}>{children}</Pressable> };
});
jest.mock('@/lib/haptics', () => ({ haptics: { success: jest.fn(), error: jest.fn(), selection: jest.fn() }, fireHaptic: jest.fn() }));

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };
const wrap = (node) => render(<SafeAreaProvider initialMetrics={metrics}>{node}</SafeAreaProvider>);

const tiers = [
  { tierId: 'member', name: 'Member', rank: 0, requirement: null, requirementNote: null },
  { tierId: 'gold', name: 'Gold Elite', rank: 2, requirement: 25, requirementNote: null },
  { tierId: 'platinum', name: 'Platinum Elite', rank: 3, requirement: 50, requirementNote: null },
];
const marriott = { programId: 'marriott-bonvoy', name: 'Marriott Bonvoy', kind: 'hotel', qualifyingUnit: 'nights', sortOrder: 10, tiers, held: true };
const hilton = { programId: 'hilton-honors', name: 'Hilton Honors', kind: 'hotel', qualifyingUnit: 'nights', sortOrder: 20, tiers, held: false };
const etihad = { programId: 'etihad-guest', name: 'Etihad Guest', kind: 'airline', qualifyingUnit: null, sortOrder: 70, tiers, held: false };

const overview = (over = {}) => ({
  memberships: [
    {
      programId: 'marriott-bonvoy', name: 'Marriott Bonvoy', kind: 'hotel', tier: { tierId: 'gold', name: 'Gold Elite', rank: 2 }, progress: 42,
      next: { tierId: 'platinum', name: 'Platinum Elite', requirement: 50, unit: 'nights', note: null, toGo: 8 },
    },
  ],
  opportunities: [
    {
      offerId: 'hm', kind: 'match', title: 'Hilton Gold', costNote: 'Free', detail: 'Hilton gives you Gold for 90 days.', url: 'https://example.com/hilton',
      endsOn: null, program: { programId: 'hilton-honors', name: 'Hilton Honors' }, because: { programId: 'marriott-bonvoy', programName: 'Marriott Bonvoy', tierName: 'Gold Elite' }, confidence: 'reported',
    },
  ],
  programs: [marriott, hilton, etihad],
  ...over,
});

beforeEach(() => {
  mockSave.mockReset();
  mockRemove.mockReset();
  mockPush.mockReset();
  mockParams = {};
  mockLoyalty = { isPending: false, error: null, refetch: jest.fn(), data: overview() };
});

test('leads with what you can get, then your ranks with how far the next one is', () => {
  const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
  wrap(<LoyaltyScreen />);

  expect(screen.getByText('Status match · Free')).toBeTruthy();
  expect(screen.getByText('Hilton Gold')).toBeTruthy();
  expect(screen.getByText('Because you’re Marriott Bonvoy Gold Elite.')).toBeTruthy();
  expect(screen.getByText('8 nights to Platinum Elite')).toBeTruthy();

  fireEvent.press(screen.getByText('See how'));
  expect(open).toHaveBeenCalledWith('https://example.com/hilton');
});

test('an empty tracker asks for a first membership', () => {
  mockLoyalty.data = overview({ memberships: [], opportunities: [], programs: [{ ...marriott, held: false }] });
  wrap(<LoyaltyScreen />);
  expect(screen.getByText(/Add the hotels and airlines you are a member of/)).toBeTruthy();
  fireEvent.press(screen.getByText('Add a membership'));
  expect(mockPush).toHaveBeenCalledWith('/loyalty-edit');
});

test('says so when the ranks qualify for nothing', () => {
  mockLoyalty.data = overview({ opportunities: [] });
  wrap(<LoyaltyScreen />);
  expect(screen.getByText('Nothing to claim with these ranks right now.')).toBeTruthy();
});

test('adding: pick a program not yet held, then a rank, then save', () => {
  wrap(<MembershipEditScreen />);

  expect(screen.queryByText('Marriott Bonvoy')).toBeNull(); // already held
  fireEvent.press(screen.getByText('Hilton Honors'));
  fireEvent.press(screen.getByText('Gold Elite'));
  fireEvent.press(screen.getByText('Save'));

  expect(mockSave).toHaveBeenCalledWith({ programId: 'hilton-honors', tierId: 'gold', progress: null }, expect.any(Object));
});

test('a program without a qualifying unit asks for no progress', () => {
  wrap(<MembershipEditScreen />);
  fireEvent.press(screen.getByText('Etihad Guest'));
  expect(screen.queryByText(/so far this year/)).toBeNull();
});

test('editing starts from the saved rank and can remove the membership', () => {
  mockParams = { programId: 'marriott-bonvoy' };
  wrap(<MembershipEditScreen />);

  fireEvent.press(screen.getByText('Save'));
  expect(mockSave).toHaveBeenCalledWith({ programId: 'marriott-bonvoy', tierId: 'gold', progress: 42 }, expect.any(Object));

  fireEvent.press(screen.getByText('Remove this membership'));
  expect(mockRemove).toHaveBeenCalledWith('marriott-bonvoy', expect.any(Object));
});

test('saving without a rank asks for one', () => {
  wrap(<MembershipEditScreen />);
  fireEvent.press(screen.getByText('Hilton Honors'));
  fireEvent.press(screen.getByText('Save'));
  expect(screen.getByText('Choose your rank.')).toBeTruthy();
  expect(mockSave).not.toHaveBeenCalled();
});
