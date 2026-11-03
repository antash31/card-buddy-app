/* global test, expect, describe */
// #genai: Transaction lines on the card page.
import { transactionAmount, transactionDate, transactionDetail, transactionTitle } from './transactionsCopy';

const event = (over = {}) => ({
  eventId: 'e', merchantRaw: null, merchantCode: null, eventType: 'purchase', currency: 'INR', amountMinor: 125000,
  direction: 'debit', occurredAt: '2026-11-03T10:42:00.000Z', categoryCode: 'food_delivery', source: 'android_sms',
  processingState: 'confirmed', transactionStatus: 'posted', ...over,
});

describe('transactionsCopy', () => {
  test('a buy is a minus, a refund a plus, in rupees', () => {
    expect(transactionAmount(event())).toBe('−Rs.1,250.00');
    expect(transactionAmount(event({ direction: 'credit', amountMinor: 30000 }))).toBe('+Rs.300.00');
  });

  test('another currency keeps its code', () => {
    expect(transactionAmount(event({ currency: 'USD', amountMinor: 1999 }))).toBe('−USD 19.99');
  });

  test('the shop is the title, then the kind of event', () => {
    expect(transactionTitle(event({ merchantRaw: 'SWIGGY' }))).toBe('SWIGGY');
    expect(transactionTitle(event({ merchantCode: 'zomato' }))).toBe('Zomato');
    expect(transactionTitle(event())).toBe('Purchase');
    expect(transactionTitle(event({ eventType: null }))).toBe('Card transaction');
  });

  test('says when something needs a check or is not final', () => {
    expect(transactionDetail(event({ processingState: 'needs_review', transactionStatus: 'pending' }))).toBe(
      'food delivery · Bank text message · Needs a check · Not final yet',
    );
    expect(transactionDetail(event())).toBe('food delivery · Bank text message');
  });

  test('a missing date is said plainly', () => {
    expect(transactionDate(null)).toBe('The date is not known yet');
    expect(transactionDate('nonsense')).toBe('The date is not known yet');
    expect(transactionDate('2026-11-03T10:42:00.000Z')).toMatch(/2026/);
  });
});
