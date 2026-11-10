// #genai: Loyalty tracker words. The API returns ranks, numbers and the offers' own short text; the
// sentences around them live here.
import { formatShortDate } from '@/lib/dates';

const PROGRESS_MAX = 100_000;

function units(count, unit) {
  if (!unit) return '';
  const singular = unit.endsWith('s') ? unit.slice(0, -1) : unit;
  return count === 1 ? singular : unit;
}

/** The small line above an offer: what kind it is and what it costs, or when it ends. */
export function eyebrow(opportunity) {
  if (opportunity.kind === 'match') {
    return opportunity.costNote ? `Status match · ${opportunity.costNote}` : 'Status match';
  }
  return opportunity.endsOn ? `${opportunity.program.name} · ends ${formatShortDate(opportunity.endsOn)}` : opportunity.program.name;
}

/** Why the member is seeing it. */
export function becauseLine(opportunity) {
  if (opportunity.because) return `Because you’re ${opportunity.because.programName} ${opportunity.because.tierName}.`;
  return `For ${opportunity.program.name} members.`;
}

/** Under a rank: how far the next one is, or what it needs, or that this is the top. */
export function nextLine(membership) {
  const next = membership.next;
  if (!next) return 'Top rank';
  if (next.toGo !== null) {
    if (next.toGo === 0) return `You have enough for ${next.name}. Update your rank when it changes.`;
    return `${next.toGo.toLocaleString('en-IN')} ${units(next.toGo, next.unit)} to ${next.name}`;
  }
  if (next.requirement !== null) {
    return `${next.name} at ${next.requirement.toLocaleString('en-IN')} ${units(next.requirement, next.unit)} a year`;
  }
  return `Next: ${next.name}`;
}

export function emptyText() {
  return 'Add the hotels and airlines you are a member of. We will show what your rank can get you elsewhere.';
}

export function noOffersText() {
  return 'Nothing to claim with these ranks right now.';
}

export const FOOTNOTE =
  'Offers come from travel sites and change often. Check the program’s own page before you apply or pay.';

/** The optional progress field's label, from the program's qualifying unit; null when it has none. */
export function progressLabel(program) {
  if (!program?.qualifyingUnit) return null;
  const unit = program.qualifyingUnit;
  return `${unit.charAt(0).toUpperCase()}${unit.slice(1)} so far this year`;
}

/** The field's text → `{ value }` (a number, or null when blank) or `{ error }`. */
export function parseProgress(text) {
  const trimmed = String(text ?? '').replace(/,/g, '').trim();
  if (trimmed === '') return { value: null };
  const value = Number(trimmed);
  if (!Number.isFinite(value) || value < 0) return { error: 'Use a number, 0 or more.' };
  if (value > PROGRESS_MAX) return { error: 'That number looks too high.' };
  return { value };
}

export function groupPrograms(programs) {
  return [
    { kind: 'hotel', label: 'Hotels', items: programs.filter((program) => program.kind === 'hotel') },
    { kind: 'airline', label: 'Airlines', items: programs.filter((program) => program.kind === 'airline') },
  ].filter((group) => group.items.length > 0);
}
