// #genai: The navigation bar's content and geometry — pure, so the curve can be tested.
//
// The bar is a band bent into an arch: the centreline is a parabola that is highest in the middle and
// falls toward the ends. Both edges are exact offset curves of it and the ends are true semicircles,
// so the outline is built point by point (`barPath`) — which is also what lets the active tool's notch
// be carved into the top edge and slide along it. Items sit on the centreline and tilt to follow it.
import { AuditIcon, CoinsIcon, MedalIcon, SearchIcon, ShieldIcon, TransferIcon } from '@/components/icons';

export const NAV_ITEMS = [
  { key: 'audit', route: '/wallet-audit', label: 'Audit', Icon: AuditIcon },
  { key: 'finder', route: '/card-finder', label: 'Finder', Icon: SearchIcon },
  { key: 'credit', route: '/credit-health', label: 'Credit', Icon: ShieldIcon },
  { key: 'points', route: '/points-bank', label: 'Points', Icon: CoinsIcon },
  { key: 'send', route: '/best-points', label: 'Send', Icon: TransferIcon },
  { key: 'ranks', route: '/loyalty', label: 'Ranks', Icon: MedalIcon },
];

/** The bar is shown on Cards (home) and on the six screens it leads to — nowhere else. */
const BAR_PATHS = ['/', ...NAV_ITEMS.map((item) => item.route)];

export function showsNavBar(pathname) {
  return BAR_PATHS.includes(pathname);
}

/** Index of the item whose screen is open, or -1 on Cards. */
export function activeNavIndex(pathname) {
  return NAV_ITEMS.findIndex((item) => item.route === pathname);
}

export const BAR_THICKNESS = 68;
export const BAR_RISE = 16;
/** Headroom above the band for the active tool's bubble, which stands half out of it. */
export const BAR_POP = 28;
/** Room under the band for its slab and shadow. */
export const BAR_SHADOW = 24;
export const BAR_HEIGHT = BAR_POP + BAR_THICKNESS + BAR_RISE + BAR_SHADOW;
/** Space a scrolling screen leaves under its content so the last row clears the bar. */
export const BAR_RESERVE = BAR_THICKNESS + BAR_RISE + BAR_SHADOW + 36;
const SAMPLES = 150;

/**
 * The notch the bubble sits in, drawn as two arcs that meet tangentially: a round bottom (a circle a
 * little bigger than the bubble, so a ring of gap shows all the way round) and, where it meets the edge,
 * a rounded shoulder curving the other way. Nothing in it is a corner or a straight line.
 */
export const NOTCH_DEPTH = 32;
const BOTTOM_R = 31;
const SHOULDER_R = 18;
const BOTTOM_CY = NOTCH_DEPTH - BOTTOM_R;
/** Where the shoulder meets the top edge: the notch's half-width at rest. */
export const NOTCH_HALF = Math.sqrt((BOTTOM_R + SHOULDER_R) ** 2 - (SHOULDER_R - BOTTOM_CY) ** 2);
/** Where the two arcs meet. */
const JOIN_X = (NOTCH_HALF * BOTTOM_R) / (BOTTOM_R + SHOULDER_R);
export const BUBBLE = 52;

/**
 * How far the top edge is pushed down at `dx` from the notch centre. `depth` and `wide` are factors on
 * the resting notch: 0 depth is no notch, a wide shallow one is the liquid in motion between tabs.
 */
export function notchDent(dx, depth, wide) {
  'worklet';
  if (depth <= 0) return 0;
  // Stretch the resting profile sideways by `wide` and downward by `depth`; it stays smooth either way.
  const x = Math.abs(dx) / wide;
  let y = 0;
  if (x <= JOIN_X) y = BOTTOM_CY + Math.sqrt(Math.max(BOTTOM_R * BOTTOM_R - x * x, 0));
  else if (x < NOTCH_HALF) y = SHOULDER_R - Math.sqrt(Math.max(SHOULDER_R * SHOULDER_R - (NOTCH_HALF - x) ** 2, 0));
  return depth * y;
}

/**
 * Where everything sits for a bar `width` points wide with `count` items.
 * `at(pos)` takes a (possibly fractional) item position and returns the point on the centreline, the
 * tilt there in radians, and the matching point on the top edge; it is a worklet so the UI thread can
 * use it. `barPath(nx, depth, wide)` is the outline with a notch at x = `nx`.
 */
export function barGeometry(width, count = NAV_ITEMS.length) {
  const half = BAR_THICKNESS / 2;
  const x0 = half;
  const x1 = width - half;
  const span = (x1 - x0) / 2;
  const mid = width / 2;
  // The first and last items sit far enough in that their notch lies fully on the top edge, never
  // over the rounded ends — so every tool, side ones included, gets the same curve.
  // A few points more cover the shift of the top-edge point along the tilt at the ends (about 5 at
  // six tools on a phone-width bar; the margin is 4 plus the test's 1-point tolerance).
  const firstCentre = half + NOTCH_HALF + 4;
  const inset = (firstCentre - width / (2 * count)) / (1 - 1 / count);
  const slot = (width - inset * 2) / count;

  function at(pos) {
    'worklet';
    const x = inset + slot * (pos + 0.5);
    const u = (x - mid) / span;
    const y = half + BAR_RISE * u * u;
    const angle = Math.atan((2 * BAR_RISE * u) / span);
    return { x, y, angle, topX: x + half * Math.sin(angle), topY: y - half * Math.cos(angle) };
  }

  function barPath(nx, depth, wide) {
    'worklet';
    let d = '';
    for (let i = 0; i <= SAMPLES; i += 1) {
      const x = x0 + ((x1 - x0) * i) / SAMPLES;
      const u = (x - mid) / span;
      const a = Math.atan((2 * BAR_RISE * u) / span);
      const px = x + half * Math.sin(a);
      // The notch fades out over the last stretch of the edge so a wide dip never leaves a step at the cap.
      const edge = Math.min(px - x0, x1 - px) / 22;
      const taper = edge >= 1 ? 1 : edge <= 0 ? 0 : edge * edge * (3 - 2 * edge);
      const py = half + BAR_RISE * u * u - half * Math.cos(a) + notchDent(px - nx, depth, wide) * taper;
      d += `${i === 0 ? 'M' : 'L'}${px.toFixed(1)} ${py.toFixed(1)} `;
    }
    const aEnd = Math.atan((2 * BAR_RISE) / span);
    const yEnd = half + BAR_RISE;
    d += `A${half} ${half} 0 0 1 ${(x1 - half * Math.sin(aEnd)).toFixed(1)} ${(yEnd + half * Math.cos(aEnd)).toFixed(1)} `;
    for (let i = SAMPLES; i >= 0; i -= 1) {
      const x = x0 + ((x1 - x0) * i) / SAMPLES;
      const u = (x - mid) / span;
      const a = Math.atan((2 * BAR_RISE * u) / span);
      d += `L${(x - half * Math.sin(a)).toFixed(1)} ${(half + BAR_RISE * u * u + half * Math.cos(a)).toFixed(1)} `;
    }
    const aStart = Math.atan((-2 * BAR_RISE) / span);
    d += `A${half} ${half} 0 0 1 ${(x0 + half * Math.sin(aStart)).toFixed(1)} ${(yEnd - half * Math.cos(aStart)).toFixed(1)} Z`;
    return d;
  }

  return { slot, at, barPath };
}
