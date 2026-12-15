// #genai: Hand-rolled SVG icons — a handful of 24px glyphs, drawn on a shared grid so stroke
// weight and optical size stay consistent without pulling in an icon library.
import Svg, { Circle, Ellipse, Line, Path, Polyline, Rect } from 'react-native-svg';

// A 1.8 stroke with round caps and joins: heavy enough to sit comfortably beside Manrope's
// semibold labels and to survive on a translucent glass ground, soft enough to match the
// generously rounded surfaces they live on.
function Glyph({ size = 20, color = 'currentColor', strokeWidth = 1.8, children }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </Svg>
  );
}

export function EyeIcon(props) {
  return (
    <Glyph {...props}>
      <Path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
      <Circle cx="12" cy="12" r="3" />
    </Glyph>
  );
}

export function EyeOffIcon(props) {
  return (
    <Glyph {...props}>
      <Path d="M10.6 5.2A9.9 9.9 0 0 1 12 5c6.4 0 10 7 10 7a17.9 17.9 0 0 1-3.1 4.1" />
      <Path d="M6.3 6.5A17.6 17.6 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 4.5-1.1" />
      <Path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
      <Line x1="3" y1="3" x2="21" y2="21" />
    </Glyph>
  );
}

export function MailIcon(props) {
  return (
    <Glyph {...props}>
      <Rect x="2.5" y="4.5" width="19" height="15" rx="3" />
      <Path d="m3.5 7 7.4 5.2a2 2 0 0 0 2.2 0L20.5 7" />
    </Glyph>
  );
}

export function LockIcon(props) {
  return (
    <Glyph {...props}>
      <Rect x="4" y="10.5" width="16" height="10.5" rx="2.5" />
      <Path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    </Glyph>
  );
}

export function UserIcon(props) {
  return (
    <Glyph {...props}>
      <Circle cx="12" cy="8" r="3.8" />
      <Path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
    </Glyph>
  );
}

export function ArrowLeftIcon(props) {
  return (
    <Glyph {...props}>
      <Line x1="20" y1="12" x2="4" y2="12" />
      <Polyline points="10 6 4 12 10 18" />
    </Glyph>
  );
}

export function CheckIcon(props) {
  return (
    <Glyph {...props}>
      <Polyline points="4 12.5 9.5 18 20 6.5" />
    </Glyph>
  );
}

export function CameraIcon(props) {
  return (
    <Glyph {...props}>
      <Path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h1.9l1.3-2h6.6l1.3 2h1.9A2.5 2.5 0 0 1 21 8.5v9A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5Z" />
      <Circle cx="12" cy="13" r="3.6" />
    </Glyph>
  );
}

export function AlertIcon(props) {
  return (
    <Glyph {...props}>
      <Circle cx="12" cy="12" r="9" />
      <Line x1="12" y1="7.5" x2="12" y2="13" />
      <Line x1="12" y1="16.5" x2="12" y2="16.6" />
    </Glyph>
  );
}

export function SearchIcon(props) {
  return (
    <Glyph {...props}>
      <Circle cx="11" cy="11" r="6.5" />
      <Line x1="16" y1="16" x2="21" y2="21" />
    </Glyph>
  );
}

export function PlusIcon(props) {
  return (
    <Glyph {...props}>
      <Line x1="12" y1="5" x2="12" y2="19" />
      <Line x1="5" y1="12" x2="19" y2="12" />
    </Glyph>
  );
}

export function ChevronRightIcon(props) {
  return (
    <Glyph {...props}>
      <Polyline points="9 5 16 12 9 19" />
    </Glyph>
  );
}

export function SunIcon(props) {
  return (
    <Glyph {...props}>
      <Circle cx="12" cy="12" r="4" />
      <Line x1="12" y1="2.5" x2="12" y2="4.5" />
      <Line x1="12" y1="19.5" x2="12" y2="21.5" />
      <Line x1="2.5" y1="12" x2="4.5" y2="12" />
      <Line x1="19.5" y1="12" x2="21.5" y2="12" />
      <Line x1="5.6" y1="5.6" x2="7" y2="7" />
      <Line x1="17" y1="17" x2="18.4" y2="18.4" />
      <Line x1="18.4" y1="5.6" x2="17" y2="7" />
      <Line x1="7" y1="17" x2="5.6" y2="18.4" />
    </Glyph>
  );
}

export function MoonIcon(props) {
  return (
    <Glyph {...props}>
      <Path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
    </Glyph>
  );
}

export function DeviceIcon(props) {
  return (
    <Glyph {...props}>
      <Rect x="2.5" y="4.5" width="19" height="12" rx="2" />
      <Line x1="8.5" y1="20" x2="15.5" y2="20" />
      <Line x1="12" y1="16.5" x2="12" y2="20" />
    </Glyph>
  );
}

export function ArrowRightIcon(props) {
  return (
    <Glyph {...props}>
      <Line x1="5" y1="12" x2="19" y2="12" />
      <Polyline points="13 6 19 12 13 18" />
    </Glyph>
  );
}

/** Audit — a clipboard with a tick and two lines. */
export function AuditIcon(props) {
  return (
    <Glyph {...props}>
      <Rect x="5" y="4.5" width="14" height="16.5" rx="2.5" />
      <Path d="M9 4.5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v.5" />
      <Polyline points="8.8 11.5 10.6 13.3 14.2 9.7" />
      <Line x1="9" y1="17" x2="15" y2="17" />
    </Glyph>
  );
}

/** Credit health — a shield with a tick. */
export function ShieldIcon(props) {
  return (
    <Glyph {...props}>
      <Path d="M12 3 5 5.8v5.4c0 4.4 2.9 8.2 7 9.8 4.1-1.6 7-5.4 7-9.8V5.8L12 3Z" />
      <Polyline points="8.8 12 11 14.2 15.4 9.8" />
    </Glyph>
  );
}

/** Points bank — a stack of coins. */
export function CoinsIcon(props) {
  return (
    <Glyph {...props}>
      <Ellipse cx="12" cy="6.5" rx="7" ry="3" />
      <Path d="M5 6.5v5c0 1.66 3.13 3 7 3s7-1.34 7-3v-5" />
      <Path d="M5 11.5v5c0 1.66 3.13 3 7 3s7-1.34 7-3v-5" />
    </Glyph>
  );
}

/** Tracking — a pulse line. */
export function ActivityIcon(props) {
  return (
    <Glyph {...props}>
      <Polyline points="3 12 7.5 12 10 5.5 14 18.5 16.5 12 21 12" />
    </Glyph>
  );
}

export function LogOutIcon(props) {
  return (
    <Glyph {...props}>
      <Path d="M15 20H6.5A1.5 1.5 0 0 1 5 18.5v-13A1.5 1.5 0 0 1 6.5 4H15" />
      <Polyline points="14 8.5 18.5 12 14 15.5" />
      <Line x1="18.5" y1="12" x2="9.5" y2="12" />
    </Glyph>
  );
}

/** Card Nest — a stack of cards seen slightly from the side. */
export function NestIcon(props) {
  return (
    <Glyph {...props}>
      <Rect x="3" y="7.5" width="18" height="12.5" rx="2.5" />
      <Path d="M6 7.5V6a2 2 0 0 1 2-2h11" />
      <Line x1="3" y1="11.5" x2="21" y2="11.5" />
    </Glyph>
  );
}

/** Benefits — a wrapped gift. */
export function GiftIcon(props) {
  return (
    <Glyph {...props}>
      <Rect x="3" y="8" width="18" height="4.5" rx="1.2" />
      <Rect x="4.8" y="12.5" width="14.4" height="8" rx="1.6" />
      <Line x1="12" y1="8" x2="12" y2="20.5" />
      <Path d="M12 8H8.6a2.3 2.3 0 1 1 0-4.6C11 3.4 12 8 12 8Z" />
      <Path d="M12 8h3.4a2.3 2.3 0 1 0 0-4.6C13 3.4 12 8 12 8Z" />
    </Glyph>
  );
}

/** Transactions — a receipt with its torn edge. */
export function ReceiptIcon(props) {
  return (
    <Glyph {...props}>
      <Path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" />
      <Line x1="9.2" y1="8" x2="14.8" y2="8" />
      <Line x1="9.2" y1="12" x2="14.8" y2="12" />
    </Glyph>
  );
}

/** Where to send points — two arrows passing each other (a transfer). */
export function TransferIcon(props) {
  // #genai
  return (
    <Glyph {...props}>
      <Line x1="4" y1="8" x2="19" y2="8" />
      <Polyline points="15.5 4.5 19 8 15.5 11.5" />
      <Line x1="20" y1="16" x2="5" y2="16" />
      <Polyline points="8.5 12.5 5 16 8.5 19.5" />
    </Glyph>
  );
}

/** Hotel and airline ranks — a medal on its ribbon. */
export function MedalIcon(props) {
  // #genai
  return (
    <Glyph {...props}>
      <Circle cx="12" cy="14.5" r="5" />
      <Path d="M8.6 10.9 6.5 3.5h4l1.5 4" />
      <Path d="M15.4 10.9l2.1-7.4h-4L12 7.5" />
      <Polyline points="12 12.3 12.9 14.1 14.8 14.3 13.4 15.6 13.8 17.5 12 16.5 10.2 17.5 10.6 15.6 9.2 14.3 11.1 14.1 12 12.3" />
    </Glyph>
  );
}
