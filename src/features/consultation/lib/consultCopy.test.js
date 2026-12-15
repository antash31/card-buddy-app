/* global test, expect */
// #genai: Words for consultations: India time regardless of the phone's zone, plain labels, no invented facts.
import { askedFor, clockLabel, contactLine, dayLabel, istLabel, limitText, phoneLabel, slotHours, statusLine, topicLabel } from './consultCopy';

const slots = [
  { slot: 'morning', from: '10:00', to: '13:00' },
  { slot: 'afternoon', from: '13:00', to: '17:00' },
  { slot: 'evening', from: '17:00', to: '20:00' },
];

test('clock and window labels', () => {
  expect(clockLabel('10:00')).toBe('10 am');
  expect(clockLabel('13:00')).toBe('1 pm');
  expect(clockLabel('00:00')).toBe('12 am');
  expect(clockLabel('12:30')).toBe('12:30 pm');
  expect(slotHours(slots[2])).toBe('5 pm – 8 pm');
});

test('a day is built from its parts, with the right weekday', () => {
  expect(dayLabel('2026-12-16')).toBe('Wed 16 Dec');
  expect(dayLabel('2027-01-01')).toBe('Fri 1 Jan');
  expect(dayLabel('nonsense')).toBe('—');
});

test('a confirmed time reads in India time', () => {
  // 10:30 UTC is 4 pm in India.
  expect(istLabel('2026-12-17T10:30:00Z')).toBe('Thu 17 Dec, 4 pm');
  // 20:00 UTC on the 17th is already the 18th in India.
  expect(istLabel('2026-12-17T20:00:00Z')).toBe('Fri 18 Dec, 1:30 am');
});

test('status lines say where a request stands', () => {
  expect(statusLine({ status: 'requested' })).toBe('Requested. We will confirm a time.');
  expect(statusLine({ status: 'confirmed', scheduledAt: '2026-12-17T10:30:00Z' })).toBe('Confirmed for Thu 17 Dec, 4 pm IST');
  expect(statusLine({ status: 'completed', scheduledAt: '2026-12-17T10:30:00Z' })).toBe('Done on Thu 17 Dec');
  expect(statusLine({ status: 'cancelled' })).toBe('Cancelled');
});

test('what was asked for, and topics', () => {
  expect(askedFor({ preferredDate: '2026-12-16', preferredSlot: 'evening' }, slots)).toBe('Wed 16 Dec, evening (5 pm – 8 pm)');
  expect(topicLabel('next_card')).toBe('Which card to get next');
  expect(topicLabel('unknown')).toBe('Something else');
});

test('contact line uses the profile number, and falls back to email', () => {
  expect(phoneLabel('9876543210')).toBe('+91 98765 43210');
  expect(phoneLabel('123')).toBeNull();
  expect(contactLine('9876543210')).toBe('We will contact you on +91 98765 43210, the number in your profile.');
  expect(contactLine(null)).toBe('We will contact you by email.');
  expect(limitText(2)).toBe('You have 2 open requests. Cancel one to ask for another.');
});
