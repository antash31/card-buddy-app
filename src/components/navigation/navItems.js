// #genai: The navigation bar's content and geometry — pure, so the curve can be tested.
//
// The bar is a band bent into an arch: the centreline is a parabola that is highest in the middle and
// falls toward the ends. Both edges are exact offset curves of it and the ends are true semicircles,
// so the outline is built point by point (`barPath`) — which is also what lets the active tool's notch
// be carved into the top edge and slide along it. Items sit on the centreline and tilt to follow it.
import { AuditIcon, CoinsIcon, SearchIcon, ShieldIcon } from '@/components/icons';

export const NAV_ITEMS = [
  { key: 'audit', route: '/wallet-audit', label: 'Audit', Icon: AuditIcon },
  { key: 'finder', route: '/card-finder', label: 'Finder', Icon: SearchIcon },
  { key: 'credit', route: '/credit-health', label: 'Credit', Icon: ShieldIcon },
  { key: 'points', route: '/points-bank', label: 'Points', Icon: CoinsIcon },
];

/** The bar is shown on Cards (home) and on the four screens it leads to — nowhere else. */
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
const CAP_INSET = 6;
const SAMPLES = 90;

/** The notch the bubble sits in: how deep and how wide (half-width) it is at rest. */
export const NOTCH_DEPTH = 32;
export const NOTCH_HALF = 38;
export const BUBBLE = 52;

/**
 * How far the top edge is pushed down at `dx` from the notch centre. `depth` and `wide` are factors on
 * the resting notch: 0 depth is no notch, a wide shallow one is the liquid in motion between tabs.
 */
export function notchDent(dx, depth, wide) {
  'worklet';
  const half = NOTCH_HALF * wide;
  const t = Math.abs(dx) / half;
  if (t >= 1 || depth <= 0) return 0;
  return depth * NOTCH_DEPTH * Math.pow(1 - t * t, 1.25);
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
  const slot = (width - CAP_INSET * 2) / count;

  function at(pos) {
    'worklet';
    const x = CAP_INSET + slot * (pos + 0.5);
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
      const py = half + BAR_RISE * u * u - half * Math.cos(a) + notchDent(px - nx, depth, wide);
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
