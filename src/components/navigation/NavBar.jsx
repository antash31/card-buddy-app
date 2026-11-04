// #genai: The navigation bar — four tools on a bar bent into an arch, with the open tool standing out of
// a notch in its top edge.
//
// Changing tool is one piece of liquid, not a highlight jumping between icons:
//   1. the bubble drains back into the bar and the notch it sat in deepens as it goes,
//   2. the notch lets go of its depth, stretches wide and shallow, and runs along the arch to the new tool
//      (the old tool's icon is back in the bar by then),
//   3. at the new tool it narrows and deepens again and the bubble rises out of it.
// Four shared values drive it — where the notch is, how deep, how wide, and how much bubble there is —
// and the outline is rebuilt from them on the UI thread every frame (`barPath`). Interrupt it with another
// tap and each value carries on from where it is.
//
// Labels stay visible: this is opened at a counter, and four unlabelled glyphs ask for a legend.
import { usePathname, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  FadeOutDown,
  useAnimatedProps,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { G, Path } from 'react-native-svg';

import { PressableScale } from '@/components/motion/PressableScale';
import { useReduceMotion } from '@/hooks/useMotionPreferences';
import { useTheme } from '@/providers/ThemeProvider';
import { timings } from '@/theme/motion';

import {
  BAR_HEIGHT,
  BAR_POP,
  BAR_RISE,
  BAR_SHADOW,
  BAR_THICKNESS,
  BUBBLE,
  NAV_ITEMS,
  activeNavIndex,
  barGeometry,
} from './navItems';

const GUTTER = 12;
const AnimatedPath = Animated.createAnimatedComponent(Path);
// The bubble rising out of its notch: quick, with a touch of overshoot.
const RISE = { dampingRatio: 0.78, duration: 280 };

export function NavBar() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();
  const reduceMotion = useReduceMotion();
  const { width: screenWidth } = useWindowDimensions();

  const width = screenWidth - GUTTER * 2;
  const { slot, at, barPath } = useMemo(() => barGeometry(width), [width]);
  const active = activeNavIndex(pathname);

  // Where the notch is (in items; fractional while it runs), how deep and wide it is as a multiple of
  // its resting size, and how much bubble there is (0 drained, 1 risen).
  const pos = useSharedValue(Math.max(active, 0));
  const depth = useSharedValue(active >= 0 ? 1 : 0);
  const wide = useSharedValue(1);
  const bubble = useSharedValue(active >= 0 ? 1 : 0);

  const previous = useRef(active);
  // The icon in the bubble is the last tool that was open, so it does not vanish while the bubble drains.
  const shown = useRef(Math.max(active, 0));
  if (active >= 0) shown.current = active;

  useEffect(() => {
    const before = previous.current;
    previous.current = active;
    if (before === active) return;
    const inOut = Easing.inOut(Easing.cubic);
    const out = Easing.out(Easing.cubic);

    if (reduceMotion) {
      pos.value = Math.max(active, 0);
      wide.value = 1;
      depth.value = withTiming(active >= 0 ? 1 : 0, { duration: timings.fast });
      bubble.value = withTiming(active >= 0 ? 1 : 0, { duration: timings.fast });
      return;
    }

    if (active < 0) {
      // Back to Cards: the bubble drains and the notch closes behind it.
      bubble.value = withTiming(0, { duration: 100, easing: Easing.in(Easing.cubic) });
      depth.value = withSequence(withTiming(1.2, { duration: 80 }), withTiming(0, { duration: 160, easing: out }));
      wide.value = withTiming(1, { duration: 140 });
    } else if (before < 0) {
      // From Cards: the notch opens where the tool is and the bubble rises out of it.
      pos.value = active;
      wide.value = 1;
      depth.value = withTiming(1, { duration: 180, easing: out });
      bubble.value = withDelay(80, withSpring(1, RISE));
    } else {
      // Tool to tool: drain, run, rise (timeline in the header). About 0.4 seconds end to end.
      bubble.value = withSequence(
        withTiming(0, { duration: 90, easing: Easing.in(Easing.cubic) }),
        withDelay(170, withSpring(1, RISE)),
      );
      depth.value = withSequence(
        withTiming(1.2, { duration: 90 }),
        withTiming(0.3, { duration: 120, easing: inOut }),
        withDelay(80, withTiming(1, { duration: 130, easing: out })),
      );
      wide.value = withSequence(
        withDelay(60, withTiming(2.1, { duration: 130, easing: inOut })),
        withDelay(80, withTiming(1, { duration: 130, easing: out })),
      );
      pos.value = withDelay(60, withTiming(active, { duration: 230, easing: inOut }));
    }
  }, [active, pos, depth, wide, bubble, reduceMotion]);

  const outline = useDerivedValue(() => barPath(at(pos.value).topX, depth.value, wide.value));
  const outlineProps = useAnimatedProps(() => ({ d: outline.value }));

  const bubbleStyle = useAnimatedStyle(() => {
    const point = at(pos.value);
    const s = bubble.value;
    return {
      opacity: Math.min(1, Math.max(0, s * 1.6)),
      transform: [
        { translateX: point.topX - BUBBLE / 2 },
        { translateY: point.topY + 1 - BUBBLE / 2 + (1 - s) * 18 },
        { rotate: `${point.angle}rad` },
        { scale: 0.3 + 0.7 * s },
      ],
    };
  });

  const go = (item) => {
    if (item.route === pathname) return;
    // From Cards a tool is one step in; between tools the bar swaps the screen so back still means Cards.
    if (pathname === '/') router.push(item.route);
    else router.replace(item.route);
  };

  const bottom = Math.max(insets.bottom - 10, 8);
  const ShownIcon = NAV_ITEMS[shown.current].Icon;
  const shadow = theme.materials.shadow.md.shadowColor;
  const bodyHeight = BAR_THICKNESS + BAR_RISE + BAR_SHADOW;

  return (
    <Animated.View
      entering={FadeInDown.duration(260)}
      exiting={FadeOutDown.duration(180)}
      pointerEvents="box-none"
      style={[styles.wrap, { left: GUTTER, bottom, width, height: BAR_HEIGHT }]}
    >
      <View pointerEvents="box-none" style={[styles.body, { top: BAR_POP, height: bodyHeight }]}>
        <Svg width={width} height={bodyHeight} style={StyleSheet.absoluteFill} pointerEvents="none">
          {/* Cast shadow: the outline again, wider and fainter, well below. */}
          <G transform="translate(0 16)">
            <AnimatedPath animatedProps={outlineProps} fill={shadow} fillOpacity={0.05} stroke={shadow} strokeOpacity={0.03} strokeWidth={22} strokeLinejoin="round" />
            <AnimatedPath animatedProps={outlineProps} fill={shadow} fillOpacity={0.07} stroke={shadow} strokeOpacity={0.05} strokeWidth={10} strokeLinejoin="round" />
          </G>
          <AnimatedPath animatedProps={outlineProps} fill={theme.colors.surface} stroke={theme.colors.border} strokeWidth={1} />
        </Svg>

        {NAV_ITEMS.map((item, index) => (
          <Item
            key={item.key}
            item={item}
            index={index}
            focused={index === active}
            point={at(index)}
            slot={slot}
            pos={pos}
            bubble={bubble}
            onPress={() => go(item)}
          />
        ))}

        <Animated.View pointerEvents="none" style={[styles.bubble, { backgroundColor: theme.colors.primary }, theme.materials.shadow.sm, bubbleStyle]}>
          <ShownIcon size={24} color={theme.colors.onPrimary} strokeWidth={2.1} />
        </Animated.View>
      </View>
    </Animated.View>
  );
}

function Item({ item, index, focused, point, slot, pos, bubble, onPress }) {
  const theme = useTheme();
  const color = focused ? theme.colors.primary : theme.colors.textMuted;

  // The icon steps aside for the bubble only while the bubble is over it.
  const iconStyle = useAnimatedStyle(() => {
    const over = Math.max(0, 1 - Math.abs(pos.value - index) * 2);
    return { opacity: 1 - bubble.value * over };
  });

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.item,
        {
          width: slot,
          height: BAR_THICKNESS,
          left: point.x - slot / 2,
          top: point.y - BAR_THICKNESS / 2,
          transform: [{ rotate: `${point.angle}rad` }],
        },
      ]}
    >
      <PressableScale
        accessibilityRole="tab"
        accessibilityLabel={item.label}
        accessibilityState={{ selected: focused }}
        haptic="selection"
        onPress={onPress}
        scaleTo={0.94}
        dimTo={0.9}
        hitSlop={0}
        style={styles.press}
      >
        <Animated.View style={iconStyle}>
          <item.Icon size={22} color={theme.colors.textMuted} strokeWidth={1.8} />
        </Animated.View>
        <Text style={[styles.label, { color, fontFamily: focused ? theme.fonts.text.semibold : theme.fonts.text.medium }]}>
          {item.label}
        </Text>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
  },
  body: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  bubble: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: BUBBLE,
    height: BUBBLE,
    borderRadius: BUBBLE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  item: {
    position: 'absolute',
  },
  press: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  label: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.1,
  },
});
