// #genai: The navigation bar — four tools on a band bent into an arch.
//
// The band is highest in the middle and falls away toward its rounded ends; the four items sit on its
// centreline and tilt to follow it, so the bar reads as one curved object rather than a row of icons.
// The active tool is marked by a single blue lens that slides along the arch, tilting as it goes
// (position, height and angle all come from the same parabola the band is drawn with). On Cards, where
// no tool is open, the lens is away.
//
// Labels stay visible: this is opened at a counter, and four unlabelled glyphs ask for a legend.
// Selection is the lens, the colour and a heavier label, never colour alone.
import { usePathname, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  FadeInDown,
  FadeOutDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, G, LinearGradient, Path, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '@/components/motion/PressableScale';
import { useReduceMotion } from '@/hooks/useMotionPreferences';
import { useTheme } from '@/providers/ThemeProvider';
import { springs, timings } from '@/theme/motion';

import { BAR_HEIGHT, BAR_THICKNESS, NAV_ITEMS, activeNavIndex, barGeometry } from './navItems';

const GUTTER = 12;
const LENS_HEIGHT = 56;

export function NavBar() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();
  const reduceMotion = useReduceMotion();
  const { width: screenWidth } = useWindowDimensions();

  const width = screenWidth - GUTTER * 2;
  const { slot, at, path } = useMemo(() => barGeometry(width), [width]);
  const active = activeNavIndex(pathname);
  const lensWidth = slot - 8;

  // `pos` is the lens's position in items (it can be fractional mid-slide); `shown` fades it in and out.
  const pos = useSharedValue(Math.max(active, 0));
  const shown = useSharedValue(active >= 0 ? 1 : 0);
  const previous = useRef(active);

  useEffect(() => {
    if (active < 0) {
      shown.value = withTiming(0, { duration: timings.base });
    } else if (previous.current < 0) {
      // Coming from Cards: appear in place rather than sliding in from wherever it last was.
      pos.value = active;
      shown.value = withTiming(1, { duration: timings.base });
    } else {
      pos.value = reduceMotion ? withTiming(active, { duration: timings.fast }) : withSpring(active, springs.liquid);
    }
    previous.current = active;
  }, [active, pos, shown, reduceMotion]);

  const lensStyle = useAnimatedStyle(() => {
    const point = at(pos.value);
    return {
      opacity: shown.value,
      transform: [
        { translateX: point.x - lensWidth / 2 },
        { translateY: point.y - LENS_HEIGHT / 2 },
        { rotate: `${point.angle}rad` },
        { scale: 0.86 + 0.14 * shown.value },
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

  return (
    <Animated.View
      entering={FadeInDown.duration(260)}
      exiting={FadeOutDown.duration(180)}
      pointerEvents="box-none"
      style={[styles.wrap, { left: GUTTER, bottom, width, height: BAR_HEIGHT }]}
    >
      <Svg width={width} height={BAR_HEIGHT} style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <LinearGradient id="bar" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={BAR_HEIGHT}>
            <Stop offset="0" stopColor={theme.colors.surface} />
            <Stop offset="1" stopColor={theme.colors.surfaceAlt} />
          </LinearGradient>
        </Defs>
        {/* A soft cast shadow built from widening, fainter copies of the band, pushed down. */}
        <G transform="translate(0 8)">
          {[18, 12, 6].map((extra, index) => (
            <Path
              key={extra}
              d={path}
              fill="none"
              stroke={theme.materials.shadow.md.shadowColor}
              strokeOpacity={0.02 + index * 0.016}
              strokeWidth={BAR_THICKNESS + extra}
              strokeLinecap="round"
            />
          ))}
        </G>
        <Path d={path} fill="none" stroke={theme.colors.border} strokeWidth={BAR_THICKNESS + 1.5} strokeLinecap="round" />
        <Path d={path} fill="none" stroke="url(#bar)" strokeWidth={BAR_THICKNESS} strokeLinecap="round" />
      </Svg>

      <Animated.View
        pointerEvents="none"
        style={[
          styles.lens,
          {
            width: lensWidth,
            height: LENS_HEIGHT,
            borderRadius: LENS_HEIGHT / 2,
            backgroundColor: theme.colors.primary,
          },
          theme.materials.shadow.sm,
          lensStyle,
        ]}
      />

      {NAV_ITEMS.map((item, index) => {
        const point = at(index);
        const focused = index === active;
        const color = focused ? theme.colors.onPrimary : theme.colors.textMuted;

        return (
          <View
            key={item.key}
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
              onPress={() => go(item)}
              scaleTo={0.94}
              dimTo={0.9}
              hitSlop={0}
              style={styles.press}
            >
              <item.Icon size={22} color={color} strokeWidth={focused ? 2.1 : 1.8} />
              <Text
                style={[
                  styles.label,
                  { color, fontFamily: focused ? theme.fonts.text.semibold : theme.fonts.text.medium },
                ]}
              >
                {item.label}
              </Text>
            </PressableScale>
          </View>
        );
      })}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
  },
  lens: {
    position: 'absolute',
    left: 0,
    top: 0,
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
