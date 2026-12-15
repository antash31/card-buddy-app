/* global jest, test, expect, beforeEach */
// #genai: Renders the consultation screens with fixtures. Network, navigation and the confirm dialog are stubbed.
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ConsultationRequestScreen, missingAnswer } from './ConsultationRequestScreen';
import { ConsultationScreen } from './ConsultationScreen';

let mockData;
const mockRequest = jest.fn();
const mockCancel = jest.fn();
const mockPush = jest.fn();
const mockBack = jest.fn();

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
  useRouter: () => ({ push: mockPush, replace: jest.fn(), back: mockBack, canGoBack: () => true }),
  useFocusEffect: jest.fn(),
}));
jest.mock('../hooks/useConsultations', () => ({
  useConsultations: () => mockData,
  useRequestConsultation: () => ({ mutate: mockRequest, isPending: false, error: null }),
  useCancelConsultation: () => ({ mutate: mockCancel, isPending: false, error: null, variables: undefined }),
}));
jest.mock('@/store/authStore', () => ({
  useAuthStore: (select) => select({ profile: { mobileNumber: '9876543210' } }),
}));
jest.mock('@/components/motion/Reveal', () => ({ Reveal: ({ children }) => children }));
jest.mock('@/components/motion/PressableScale', () => {
  const { Pressable } = require('react-native');
  return { PressableScale: ({ children, ...props }) => <Pressable {...props}>{children}</Pressable> };
});
jest.mock('@/lib/haptics', () => ({ haptics: { success: jest.fn(), error: jest.fn(), selection: jest.fn() }, fireHaptic: jest.fn() }));

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };
const wrap = (node) => render(<SafeAreaProvider initialMetrics={metrics}>{node}</SafeAreaProvider>);

const options = {
  topics: ['next_card', 'review_cards', 'points', 'travel', 'credit_health', 'other'],
  slots: [
    { slot: 'morning', from: '10:00', to: '13:00' },
    { slot: 'afternoon', from: '13:00', to: '17:00' },
    { slot: 'evening', from: '17:00', to: '20:00' },
  ],
  days: ['2026-12-16', '2026-12-17', '2026-12-18'],
};
const item = (over = {}) => ({
  consultationId: 'c1', topic: 'next_card', preferredDate: '2026-12-16', preferredSlot: 'evening', note: null, status: 'requested',
  scheduledAt: null, meetingLink: null, advisorNote: null, createdAt: '2026-12-15T10:00:00Z', cancelledAt: null, canCancel: true, ...over,
});
const overview = (over = {}) => ({ isPending: false, error: null, refetch: jest.fn(), data: { open: [], past: [], openCount: 0, maxOpen: 2, canRequest: true, options, ...over } });

beforeEach(() => {
  mockRequest.mockReset();
  mockCancel.mockReset();
  mockPush.mockReset();
  mockBack.mockReset();
  mockData = overview();
});

test('empty: explains the service and offers to book', () => {
  wrap(<ConsultationScreen />);
  expect(screen.getByText('Talk to an expert')).toBeTruthy();
  expect(screen.getByText('No requests yet.')).toBeTruthy();
  fireEvent.press(screen.getByText('Book a call'));
  expect(mockPush).toHaveBeenCalledWith('/consultation-new');
});

test('an open request shows where it stands; cancelling asks first', () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation((title, message, buttons) => buttons[1].onPress());
  mockData = overview({ open: [item({ note: 'Thinking about Atlas' })], openCount: 1 });
  wrap(<ConsultationScreen />);
  expect(screen.getByText('Which card to get next')).toBeTruthy();
  expect(screen.getByText('Requested. We will confirm a time.')).toBeTruthy();
  expect(screen.getByText('You asked for Wed 16 Dec, evening (5 pm – 8 pm).')).toBeTruthy();
  fireEvent.press(screen.getByText('Cancel this request'));
  expect(alert).toHaveBeenCalled();
  expect(mockCancel).toHaveBeenCalledWith('c1');
  alert.mockRestore();
});

test('a confirmed request shows its India time and the meeting link', () => {
  mockData = overview({ open: [item({ status: 'confirmed', scheduledAt: '2026-12-17T10:30:00Z', meetingLink: 'https://meet.example/abc' })], openCount: 1 });
  wrap(<ConsultationScreen />);
  expect(screen.getByText('Confirmed for Thu 17 Dec, 4 pm IST')).toBeTruthy();
  expect(screen.getByText('Join the call')).toBeTruthy();
});

test('at the limit there is no booking button', () => {
  mockData = overview({ open: [item(), item({ consultationId: 'c2' })], openCount: 2, canRequest: false });
  wrap(<ConsultationScreen />);
  expect(screen.queryByText('Book a call')).toBeNull();
  expect(screen.getByText('You have 2 open requests. Cancel one to ask for another.')).toBeTruthy();
});

test('closed requests are listed under Earlier', () => {
  mockData = overview({ past: [item({ consultationId: 'old', status: 'cancelled', canCancel: false, cancelledAt: 'x' })] });
  wrap(<ConsultationScreen />);
  expect(screen.getByText('Earlier')).toBeTruthy();
  expect(screen.getByText('Cancelled')).toBeTruthy();
});

test('the form asks for each answer in turn', () => {
  expect(missingAnswer({ topic: null, day: null, slot: null, note: '' })).toBe('Choose what you want to talk about.');
  expect(missingAnswer({ topic: 'points', day: null, slot: null, note: '' })).toBe('Choose a day.');
  expect(missingAnswer({ topic: 'points', day: '2026-12-16', slot: null, note: '' })).toBe('Choose a time of day.');
  expect(missingAnswer({ topic: 'points', day: '2026-12-16', slot: 'morning', note: '' })).toBeNull();
});

test('the form sends what was chosen and shows the contact number', () => {
  wrap(<ConsultationRequestScreen />);
  expect(screen.getByText('We will contact you on +91 98765 43210, the number in your profile.')).toBeTruthy();

  fireEvent.press(screen.getByText('Send request'));
  expect(screen.getByText('Choose what you want to talk about.')).toBeTruthy();
  expect(mockRequest).not.toHaveBeenCalled();

  fireEvent.press(screen.getByText('Travel and lounges'));
  fireEvent.press(screen.getByText('Thu 17 Dec'));
  fireEvent.press(screen.getByText('Evening · 5 pm – 8 pm'));
  fireEvent.press(screen.getByText('Send request'));
  expect(mockRequest).toHaveBeenCalledWith(
    { topic: 'travel', preferredDate: '2026-12-17', preferredSlot: 'evening', note: null },
    expect.objectContaining({ onSuccess: expect.any(Function) }),
  );
});

test('the form is closed at the limit', () => {
  mockData = overview({ canRequest: false });
  wrap(<ConsultationRequestScreen />);
  expect(screen.queryByText('Send request')).toBeNull();
  expect(screen.getByText('You have 2 open requests. Cancel one to ask for another.')).toBeTruthy();
});
