// #genai: The navigation bar — four tools on a slab bent into an arch, with the open tool standing out of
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
// The bar is a little 3D: a darker slab sits just below the face so the edge and the notch have thickness,
// the face is lit from above with a bright rim, and the bubble is shaded like a bead with a highlight.
//
// Labels stay visible: this is opened at a counter, and four unlabelled glyphs ask for a legend.
import { LinearGradient as BubbleGradient } from 'expo-linear-gradient';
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
import Svg, { Defs, G, LinearGradient, Path, Stop } from 'react-native-svg';

import { PressableScale } from '@/components/motion/PressableScale';
import { useReduceMotion } from '@/hooks/useMotionPreferences';
import { useTheme } from '@/providers/ThemeProvider';
import { springs, timings } from '@/theme/motion';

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
const SLAB = 6;
const AnimatedPath = Animated.createAnimatedComponent(Path);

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
      bubble.value = withTiming(0, { duration: 160, easing: Easing.in(Easing.cubic) });
      depth.value = withSequence(withTiming(1.2, { duration: 140 }), withTiming(0, { duration: 260, easing: out }));
      wide.value = withTiming(1, { duration: 200 });
    } else if (before < 0) {
      // From Cards: the notch opens where the tool is and the bubble rises out of it.
      pos.value = active;
      wide.value = 1;
      depth.value = withTiming(1, { duration: 300, easing: out });
      bubble.value = withDelay(140, withSpring(1, springs.liquid));
    } else {
      // Tool to tool: drain, run, rise (timeline in the header).
      bubble.value = withSequence(
        withTiming(0, { duration: 150, easing: Easing.in(Easing.cubic) }),
        withDelay(330, withSpring(1, springs.liquid)),
      );
      depth.value = withSequence(
        withTiming(1.2, { duration: 150 }),
        withTiming(0.3, { duration: 200, easing: inOut }),
        withDelay(150, withTiming(1, { duration: 200, easing: out })),
      );
      wide.value = withSequence(
        withDelay(120, withTiming(2.1, { duration: 230, easing: inOut })),
        withDelay(150, withTiming(1, { duration: 200, easing: out })),
      );
      pos.value = withDelay(110, withTiming(active, { duration: 400, easing: inOut }));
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
          <Defs>
            <LinearGradient id="face" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={BAR_THICKNESS + BAR_RISE}>
              <Stop offset="0" stopColor={theme.colors.surface} />
              <Stop offset="1" stopColor={theme.colors.surfaceAlt} />
            </LinearGradient>
            <LinearGradient id="rim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={BAR_THICKNESS + BAR_RISE}>
              <Stop offset="0" stopColor={theme.colors.surface} stopOpacity="1" />
              <Stop offset="0.5" stopColor={theme.colors.border} stopOpacity="1" />
              <Stop offset="1" stopColor={theme.colors.borderStrong} stopOpacity="1" />
            </LinearGradient>
          </Defs>

          {/* Cast shadow: the outline again, wider and fainter, well below. */}
          <G transform="translate(0 16)">
            <AnimatedPath animatedProps={outlineProps} fill={shadow} fillOpacity={0.05} stroke={shadow} strokeOpacity={0.03} strokeWidth={22} strokeLinejoin="round" />
            <AnimatedPath animatedProps={outlineProps} fill={shadow} fillOpacity={0.07} stroke={shadow} strokeOpacity={0.05} strokeWidth={10} strokeLinejoin="round" />
          </G>
          {/* The slab: the bar's thickness, seen under its lit face. It follows the notch too. */}
          <G transform={`translate(0 ${SLAB})`}>
            <AnimatedPath animatedProps={outlineProps} fill={theme.colors.borderStrong} />
          </G>
          <AnimatedPath animatedProps={outlineProps} fill="url(#face)" stroke="url(#rim)" strokeWidth={1.2} />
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

        {/* Shadow on the outer view, clipping on the inner one. */}
        <Animated.View pointerEvents="none" style={[styles.bubble, theme.materials.shadow.sm, bubbleStyle]}>
          <View style={styles.bead}>
            <BubbleGradient
              colors={theme.materials.button.gradient}
              start={{ x: 0.3, y: 0 }}
              end={{ x: 0.7, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.highlight} />
            <ShownIcon size={24} color={theme.colors.onPrimary} strokeWidth={2.1} />
          </View>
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
  },
  bead: {
    flex: 1,
    borderRadius: BUBBLE / 2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlight: {
    position: 'absolute',
    top: 5,
    left: 9,
    width: 22,
    height: 11,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.3)',
    transform: [{ rotate: '-24deg' }],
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
