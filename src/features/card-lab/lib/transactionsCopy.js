// #genai: How a tracked transaction is written on the Transactions tab.
import { formatRupees } from '@/lib/money';

const STATUS_WORDS = {
  pending: 'Not final yet',
  declined: 'Declined',
  reversed: 'Reversed',
  failed: 'Failed',
};

const SOURCES = {
  android_sms: 'Bank text message',
  gmail: 'Gmail',
  microsoft_email: 'Outlook',
  manual: 'Pasted alert',
};

const words = (code) => (code ? String(code).replace(/_/g, ' ') : null);

/** The shop or, failing that, what kind of event it was. */
export function transactionTitle(event) {
  const title = event.merchantRaw || event.merchantCode || words(event.eventType);
  return title ? title.charAt(0).toUpperCase() + title.slice(1) : 'Card transaction';
}

/** "−Rs.1,250.00" for a buy, "+Rs.300.00" for money back. Other currencies keep their code. */
export function transactionAmount(event) {
  const sign = event.direction === 'credit' ? '+' : '−';
  const value = Number(event.amountMinor) / 100;
  if (!Number.isFinite(value)) return '—';
  if (!event.currency || event.currency === 'INR') return `${sign}${formatRupees(value)}`;
  return `${sign}${event.currency} ${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** "3 Nov 2026, 4:12 pm" in the device's own time zone. */
export function transactionDate(instant) {
  if (!instant) return 'The date is not known yet';
  const date = new Date(instant);
  if (!Number.isFinite(date.getTime())) return 'The date is not known yet';
  return date.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
}

/** The small line under a transaction: kind of spend, where we read it, and anything to check. */
export function transactionDetail(event) {
  return [
    words(event.categoryCode),
    SOURCES[event.source],
    event.processingState === 'needs_review' ? 'Needs a check' : event.processingState === 'ignored' ? 'Left out' : null,
    event.transactionStatus && event.transactionStatus !== 'posted' ? (STATUS_WORDS[event.transactionStatus] ?? words(event.transactionStatus)) : null,
  ]
    .filter(Boolean)
    .join(' · ');
}
