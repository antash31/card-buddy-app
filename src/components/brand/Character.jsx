// #genai: A character, drawn from parts: a soft sky behind, shoulders in a shirt, a lit round head, hair,
// eyes, a smile — and glasses, freckles, a beard or a bag strap where the character has them. Flat shapes
// with a gentle light from the top-left, so they read as friendly figures, not photographs.
//
// Everything is drawn on a 100 x 100 board and clipped to a circle, so it can be any size.
import Svg, { Circle, ClipPath, Defs, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { characterById, CHARACTERS } from './characters';

const INK = '#2A2421';

function Hair({ style, color, behind }) {
  if (behind) {
    if (style === 'long') return <Path d="M25 46 C20 72 27 80 36 80 L64 80 C73 80 80 72 75 46 Z" fill={color} />;
    if (style === 'curly') {
      return (
        <G fill={color}>
          {[[29, 40], [33, 29], [43, 23], [57, 23], [67, 29], [71, 40]].map(([cx, cy]) => (
            <Circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={9} />
          ))}
        </G>
      );
    }
    return null;
  }
  const cap = 'M26 46 C23 25 39 19 50 19 C62 19 77 25 74 46 C69 38 61 33 50 33 C39 33 31 38 26 46 Z';
  if (style === 'short' || style === 'long') return <Path d={cap} fill={color} />;
  if (style === 'bun') {
    return (
      <G fill={color}>
        <Path d={cap} />
        <Circle cx={50} cy={15} r={9} />
      </G>
    );
  }
  if (style === 'curly') return <Path d="M27 44 C27 30 40 27 50 27 C60 27 73 30 73 44 C68 37 60 34 50 34 C40 34 32 37 27 44 Z" fill={color} />;
  if (style === 'quiff') {
    return (
      <G fill={color}>
        <Path d={cap} />
        <Path d="M30 30 C34 14 58 10 70 22 C60 20 46 22 40 33 Z" />
      </G>
    );
  }
  if (style === 'beanie') {
    return (
      <G>
        <Path d="M26 42 C24 18 76 18 74 42 Z" fill={color} />
        <Rect x={25} y={38} width={50} height={8} rx={4} fill="rgba(255,255,255,0.28)" />
        <Circle cx={50} cy={17} r={5.5} fill={color} />
      </G>
    );
  }
  return null;
}

export function Character({ id, character, size = 64 }) {
  const c = character ?? characterById(id) ?? CHARACTERS[0];
  const key = c.id;

  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Defs>
        <ClipPath id={`clip-${key}`}>
          <Circle cx={50} cy={50} r={50} />
        </ClipPath>
        <LinearGradient id={`sky-${key}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={c.bg[0]} />
          <Stop offset="1" stopColor={c.bg[1]} />
        </LinearGradient>
        <RadialGradient id={`face-${key}`} cx="38%" cy="30%" r="75%">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.32} />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
        </RadialGradient>
      </Defs>

      <G clipPath={`url(#clip-${key})`}>
        <Rect width={100} height={100} fill={`url(#sky-${key})`} />

        <Hair style={c.hair} color={c.hairColor} behind />

        {/* Shoulders and neck. */}
        <Path d="M10 100 C10 79 29 71 50 71 C71 71 90 79 90 100 Z" fill={c.shirt} />
        <Path d="M10 100 C10 79 29 71 50 71 C71 71 90 79 90 100 Z" fill="rgba(0,0,0,0.08)" />
        {c.strap ? <Path d="M31 74 L66 100" stroke={c.strap} strokeWidth={5.5} strokeLinecap="round" /> : null}
        <Rect x={42} y={58} width={16} height={17} rx={7} fill={c.skin} />
        <Rect x={42} y={58} width={16} height={17} rx={7} fill="rgba(0,0,0,0.12)" />

        {/* Ears, then the head. */}
        <Circle cx={28.5} cy={49} r={4.6} fill={c.skin} />
        <Circle cx={71.5} cy={49} r={4.6} fill={c.skin} />
        <Circle cx={50} cy={46} r={22.5} fill={c.skin} />
        <Circle cx={50} cy={46} r={22.5} fill={`url(#face-${key})`} />

        {c.beard ? <Path d="M28.5 52 C28 74 72 74 71.5 52 C68 63 32 63 28.5 52 Z" fill={c.hairColor} /> : null}

        <Hair style={c.hair} color={c.hairColor} />

        {/* Face. */}
        {c.blush ? (
          <G fill="#FF7E6E" opacity={0.28}>
            <Circle cx={36} cy={55} r={3.6} />
            <Circle cx={64} cy={55} r={3.6} />
          </G>
        ) : null}
        {c.freckles ? (
          <G fill="#9A5B3C" opacity={0.55}>
            {[[41, 54], [44, 56], [38, 56], [59, 54], [56, 56], [62, 56]].map(([cx, cy]) => (
              <Circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={0.9} />
            ))}
          </G>
        ) : null}
        <Circle cx={42} cy={48} r={2.5} fill={INK} />
        <Circle cx={58} cy={48} r={2.5} fill={INK} />
        <Circle cx={42.8} cy={47.2} r={0.8} fill="#FFFFFF" />
        <Circle cx={58.8} cy={47.2} r={0.8} fill="#FFFFFF" />
        <Path d="M45 57 Q50 61.5 55 57" stroke={c.beard ? '#F4D9CF' : '#8A4439'} strokeWidth={2} strokeLinecap="round" fill="none" />

        {c.glasses ? (
          <G stroke={INK} strokeWidth={1.9} fill="none">
            <Circle cx={42} cy={48} r={7.2} />
            <Circle cx={58} cy={48} r={7.2} />
            <Path d="M49.2 47.5 Q50 46.6 50.8 47.5" />
            <Path d="M34.8 47 L29.5 46" />
            <Path d="M65.2 47 L70.5 46" />
          </G>
        ) : null}
      </G>
    </Svg>
  );
}
