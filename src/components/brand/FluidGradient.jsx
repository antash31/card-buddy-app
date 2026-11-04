// #genai: A fluid, mesh-like gradient: a base colour with soft blooms of the others drifting through it.
//
// Each bloom is a radial gradient fading to nothing, so where two meet they melt together instead of
// making a band. The whole picture is drawn larger than its frame and turned very slowly (a full turn in
// about a minute), so the colours wander the way liquid does without anything being redrawn per frame.
// A still version (`animate={false}`) is used for swatches and with reduced motion.
import { useEffect, useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { useReduceMotion } from '@/hooks/useMotionPreferences';

// Where each bloom sits, as a share of the oversized picture, and how big it is.
const BLOOMS = [
  { x: 0.3, y: 0.4, r: 0.34, color: 1, alpha: 1 },
  { x: 0.72, y: 0.34, r: 0.26, color: 2, alpha: 0.95 },
  { x: 0.55, y: 0.68, r: 0.38, color: 3, alpha: 1 },
  { x: 0.28, y: 0.72, r: 0.28, color: 1, alpha: 0.8 },
  { x: 0.5, y: 0.45, r: 0.18, color: 2, alpha: 0.55 },
];

export function FluidGradient({ colors, width, height, animate = true, style }) {
  const reduceMotion = useReduceMotion();
  // Gradient ids are global to the page on web, so each picture needs its own or they would borrow each
  // other's colours.
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const turn = useSharedValue(0);
  const moving = animate && !reduceMotion;

  useEffect(() => {
    if (!moving) return undefined;
    turn.value = withRepeat(withTiming(360, { duration: 60000, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(turn);
  }, [moving, turn]);

  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }));

  // Big enough that turning it never shows a corner of the frame.
  const size = Math.ceil(Math.hypot(width, height) * 1.15);

  return (
    <View style={[{ width, height, overflow: 'hidden', backgroundColor: colors[0] }, style]} pointerEvents="none">
      <Animated.View
        style={[
          styles.art,
          { width: size, height: size, left: (width - size) / 2, top: (height - size) / 2 },
          spin,
        ]}
      >
        <Svg width={size} height={size}>
          <Defs>
            {BLOOMS.map((bloom, index) => (
              <RadialGradient key={index} id={`bloom-${uid}-${index}`} cx="50%" cy="50%" r="50%">
                <Stop offset="0" stopColor={colors[bloom.color]} stopOpacity={bloom.alpha} />
                <Stop offset="1" stopColor={colors[bloom.color]} stopOpacity={0} />
              </RadialGradient>
            ))}
          </Defs>
          <Rect width={size} height={size} fill={colors[0]} />
          {BLOOMS.map((bloom, index) => (
            <Rect
              key={index}
              x={size * (bloom.x - bloom.r)}
              y={size * (bloom.y - bloom.r)}
              width={size * bloom.r * 2}
              height={size * bloom.r * 2}
              fill={`url(#bloom-${uid}-${index})`}
            />
          ))}
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  art: {
    position: 'absolute',
  },
});
