// #genai: Words for 1:1 consultations. The API sends codes and times; everything a member reads is here.
//
// Times are India time. A confirmed call is stored as an instant and shown at IST (UTC+5:30, no daylight
// saving) by arithmetic, so it reads the same on a phone set to another time zone.
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const IST_OFFSET_MS = 330 * 60 * 1000;

export const INTRO = 'A call with someone who knows Indian credit cards. Tell us what it is about and when suits you, and we will confirm a time.';

export const TOPIC_LABELS = {
  next_card: 'Which card to get next',
  review_cards: 'Review the cards I hold',
  points: 'Using my points',
  travel: 'Travel and lounges',
  credit_health: 'Credit score and limits',
  other: 'Something else',
};

const SLOT_NAMES = { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening' };

export function topicLabel(topic) {
  return TOPIC_LABELS[topic] ?? 'Something else';
}

/** "13:00" → "1 pm", "10:30" → "10:30 am". */
export function clockLabel(hhmm) {
  const [hours, minutes] = String(hhmm ?? '').split(':').map(Number);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return '';
  const suffix = hours >= 12 ? 'pm' : 'am';
  const twelve = hours % 12 === 0 ? 12 : hours % 12;
  return minutes === 0 ? `${twelve} ${suffix}` : `${twelve}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

/** `{ slot: 'evening', from: '17:00', to: '20:00' }` → "5 pm – 8 pm". */
export function slotHours(slot) {
  return slot ? `${clockLabel(slot.from)} – ${clockLabel(slot.to)}` : '';
}

export function slotName(code) {
  return SLOT_NAMES[code] ?? '';
}

/** `2026-12-16` → "Wed 16 Dec". Built from the parts, never through a time zone. */
export function dayLabel(isoDate) {
  const [year, month, day] = String(isoDate ?? '').split('-').map(Number);
  if (!year || !month || !day) return '—';
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return `${WEEKDAYS[weekday]} ${day} ${MONTHS[month - 1]}`;
}

/** An instant as India time: "Thu 17 Dec, 4 pm". */
export function istLabel(instant) {
  const ms = Date.parse(instant);
  if (!Number.isFinite(ms)) return '—';
  const ist = new Date(ms + IST_OFFSET_MS);
  const hhmm = `${ist.getUTCHours()}:${String(ist.getUTCMinutes()).padStart(2, '0')}`;
  return `${WEEKDAYS[ist.getUTCDay()]} ${ist.getUTCDate()} ${MONTHS[ist.getUTCMonth()]}, ${clockLabel(hhmm)}`;
}

/** What was asked for: "Wed 16 Dec, evening (5 pm – 8 pm)". */
export function askedFor(item, slots) {
  const slot = (slots ?? []).find((entry) => entry.slot === item.preferredSlot);
  const name = slotName(item.preferredSlot).toLowerCase();
  return `${dayLabel(item.preferredDate)}, ${name}${slot ? ` (${slotHours(slot)})` : ''}`;
}

/** The headline of a request, by status. */
export function statusLine(item) {
  switch (item.status) {
    case 'confirmed':
      return item.scheduledAt ? `Confirmed for ${istLabel(item.scheduledAt)} IST` : 'Confirmed';
    case 'completed':
      return item.scheduledAt ? `Done on ${istLabel(item.scheduledAt).split(',')[0]}` : 'Done';
    case 'cancelled':
      return 'Cancelled';
    default:
      return 'Requested. We will confirm a time.';
  }
}

/** "9876543210" → "+91 98765 43210". */
export function phoneLabel(mobile) {
  const digits = String(mobile ?? '').replace(/\D/g, '');
  if (digits.length !== 10) return null;
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
}

export function contactLine(mobile) {
  const phone = phoneLabel(mobile);
  return phone ? `We will contact you on ${phone}, the number in your profile.` : 'We will contact you by email.';
}

export function limitText(maxOpen) {
  return `You have ${maxOpen} open requests. Cancel one to ask for another.`;
}

export const EMPTY_TEXT = 'No requests yet.';
export const NOTE_LIMIT = 500;
