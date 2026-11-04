// #genai: The navigation bar's content and geometry — pure, so the curve can be tested.
//
// The bar is a band bent into an arch: the centreline is a parabola that is highest in the middle and
// falls toward the ends, drawn as one thick stroke with round caps (so both edges are exact offset
// curves and the ends are true semicircles). Items sit on the centreline and tilt to follow it.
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
/** Room under the band for its shadow. */
export const BAR_SHADOW = 20;
export const BAR_HEIGHT = BAR_THICKNESS + BAR_RISE + BAR_SHADOW;
/** Space a scrolling screen leaves under its content so the last row clears the bar. */
export const BAR_RESERVE = BAR_HEIGHT + 24;
const CAP_INSET = 6;

/**
 * Where everything sits for a bar `width` points wide with `count` items.
 * `at(pos)` takes a (possibly fractional) item position and returns the point on the centreline and the
 * tilt there, in radians; it is a worklet so the sliding lens can use it on the UI thread.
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
    return { x, y: half + BAR_RISE * u * u, angle: Math.atan((2 * BAR_RISE * u) / span) };
  }

  // The stroked centreline: a quadratic whose midpoint is `BAR_RISE` above its ends.
  const sideY = half + BAR_RISE;
  const path = `M ${x0} ${sideY} Q ${mid} ${sideY - 2 * BAR_RISE} ${x1} ${sideY}`;

  return { slot, at, path };
}
