// #genai: Placeholders that hold a screen's shape while its data is on the way.
//
// A spinner says "wait"; a skeleton says "this is what is coming, and where". The page keeps its
// layout from the first frame, so nothing jumps when the real cards arrive and the eye is already
// resting where the content will land.
//
// The blocks breathe (a slow opacity pulse, all blocks in step so the page reads as one surface
// loading rather than a field of blinking lights). Reduced motion holds them still at mid-opacity.
// The fill is the hairline ink wash, which is translucent, so a block reads correctly on the canvas
// and on a raised card in both themes.
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { Surface } from '@/components/surfaces/Surface';
import { useReduceMotion } from '@/hooks/useMotionPreferences';
import { useTheme } from '@/providers/ThemeProvider';

const PULSE_MS = 900;

/** One placeholder block. Size it like the thing it stands in for. */
export function Skeleton({ width = '100%', height = 14, radius, style }) {
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  const pulse = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      pulse.value = 0.5;
      return undefined;
    }
    pulse.value = withRepeat(withTiming(1, { duration: PULSE_MS, easing: Easing.inOut(Easing.quad) }), -1, true);
    return () => cancelAnimation(pulse);
  }, [pulse, reduceMotion]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: 0.55 + pulse.value * 0.45 }));

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius: radius ?? Math.min(theme.radius.xs, height / 2),
          backgroundColor: theme.colors.borderStrong,
        },
        animatedStyle,
        style,
      ]}
    />
  );
}

/** A raised card of placeholder rows: icon tile, a title line and a shorter status line. */
function SkeletonListCard({ rows = 3 }) {
  const theme = useTheme();

  return (
    <Surface padded={false}>
      {Array.from({ length: rows }, (_, index) => (
        <View key={index} style={[styles.row, { padding: theme.spacing.lg, gap: theme.spacing.md }]}>
          <Skeleton width={40} height={40} radius={theme.radius.sm} />
          <View style={[styles.copy, { gap: theme.spacing.sm }]}>
            <Skeleton width={index % 2 ? '52%' : '64%'} height={14} />
            <Skeleton width={index % 2 ? '78%' : '70%'} height={11} />
          </View>
        </View>
      ))}
    </Surface>
  );
}

/** A headline card: an eyebrow, one big figure and two lines of explanation. */
function SkeletonHeroCard() {
  const theme = useTheme();

  return (
    <Surface contentStyle={{ gap: theme.spacing.md }}>
      <Skeleton width={120} height={10} />
      <Skeleton width="58%" height={34} radius={theme.radius.sm} />
      <View style={{ gap: theme.spacing.sm }}>
        <Skeleton width="92%" height={12} />
        <Skeleton width="66%" height={12} />
      </View>
    </Surface>
  );
}

/**
 * The loading state for a tool screen: a headline card and a list card, in the order those screens
 * draw them. `variant="list"` drops the headline for screens that open on a list.
 */
export function ScreenSkeleton({ variant = 'hero', rows = 3 }) {
  const theme = useTheme();

  return (
    <View
      accessible
      accessibilityLabel="Loading"
      accessibilityRole="progressbar"
      accessibilityState={{ busy: true }}
      style={{ gap: theme.spacing.lg + theme.spacing.xs }}
    >
      {variant === 'hero' ? <SkeletonHeroCard /> : null}
      <SkeletonListCard rows={rows} />
    </View>
  );
}

/** Card Nest's loading state: the wallet stack's front card, then the tool list. */
export function WalletSkeleton() {
  const theme = useTheme();

  return (
    <View
      accessible
      accessibilityLabel="Loading your cards"
      accessibilityRole="progressbar"
      accessibilityState={{ busy: true }}
      style={{ gap: theme.spacing.lg + theme.spacing.xs }}
    >
      <View style={styles.stack}>
        <Skeleton width="86%" height={24} radius={theme.radius.lg} style={styles.peek} />
        <Skeleton width="100%" height={196} radius={theme.radius.xl} />
      </View>
      <SkeletonListCard rows={3} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  copy: {
    flex: 1,
  },
  stack: {
    alignItems: 'center',
  },
  peek: {
    marginBottom: -12,
    opacity: 0.6,
  },
});
