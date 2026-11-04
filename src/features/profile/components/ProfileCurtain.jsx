// #genai: The account curtain — a bead hanging from the top of the Cards screen on a thin cord. Pull it
// down and the whole account page comes down with it; push it back up (or tap the dimmed Cards below)
// and it goes away.
//
// One shared value, `y`, is how far the bead has been pulled (0 hanging, `open` fully down). Everything
// is a function of it (the bead shows the person's initials, which turn into an up-arrow once the page is down):
//   - the bead follows the finger and stretches as it goes, the cord lengthens behind it,
//   - the page's bottom edge trails the bead, catching up to it after the first stretch, so the page seems
//     to be dragged down by the cord rather than teleporting to the finger,
//   - Cards behind recede and dim as the page covers them,
//   - on release it springs to whichever end is nearer, carrying the speed of the flick; a fast flick
//     decides by itself, however short.
// Fully down, the bead sits on the page's bottom edge turned to an up-arrow, still the handle.
// While the curtain is down the navigation bar steps out of the way (`useCurtainStore`).
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChevronRightIcon } from '@/components/icons';
import { useReduceMotion } from '@/hooks/useMotionPreferences';
import { useTheme } from '@/providers/ThemeProvider';
import { useAuthStore } from '@/store/authStore';
import { rubberband } from '@/theme/motion';

import { useCurtainStore } from '../store/curtainStore';
import { ProfileScreen } from '../screens/ProfileScreen';

const ORB = 46;
/** Touch area around the bead, so it is easy to catch with a thumb. */
const GRAB = ORB + 26;
const SHEET_RADIUS = 38;

function initialsOf(name) {
  // Two at most: three or more stops reading as a monogram.
  return (name ?? '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

const spring = (velocity) => {
  'worklet';
  return { damping: 21, stiffness: 170, mass: 1, velocity };
};

export function ProfileCurtain({ children }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();
  const { width, height } = useWindowDimensions();
  const profile = useAuthStore((state) => state.profile);
  const setOpen = useCurtainStore((state) => state.setOpen);

  // Where the bead hangs (its centre, from the top of the screen) and how far down it is pulled when open.
  const hang = insets.top + 36;
  const downBottom = height - insets.bottom - 56;
  const open = downBottom - hang;

  const y = useSharedValue(0);
  const start = useSharedValue(0);
  const breath = useSharedValue(0);
  const nudge = useSharedValue(0);
  const [settled, setSettled] = useState(false);

  // The navigation bar leaves as soon as the bead is pulled, and the dim layer becomes tappable once down.
  useAnimatedReaction(
    () => y.value > 4,
    (now, before) => {
      if (now !== before) runOnJS(setOpen)(now);
    },
    [setOpen],
  );
  useAnimatedReaction(
    () => y.value > open - 2,
    (now, before) => {
      if (now !== before) runOnJS(setSettled)(now);
    },
    [open],
  );
  useEffect(() => () => setOpen(false), [setOpen]);

  useEffect(() => {
    if (reduceMotion) return undefined;
    // The bead breathes while it hangs, and gives one small tug a moment after the screen opens, to say
    // "pull me".
    breath.value = withRepeat(withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.sin) }), -1, true);
    nudge.value = withDelay(
      1600,
      withSequence(withSpring(14, { damping: 12, stiffness: 220 }), withSpring(0, { damping: 9, stiffness: 160 })),
    );
    return undefined;
  }, [reduceMotion, breath, nudge]);

  const close = () => {
    y.value = withSpring(0, spring(0));
  };

  const pan = Gesture.Pan()
    .onBegin(() => {
      start.value = y.value;
    })
    .onUpdate((event) => {
      const raw = start.value + event.translationY;
      // Hanging is the top stop; past fully-down the cord gives a little, then resists.
      y.value = raw < 0 ? 0 : raw > open ? open + rubberband(raw - open, 160) : raw;
    })
    .onEnd((event) => {
      const wasDown = start.value > open / 2;
      let down;
      if (event.velocityY > 700) down = true;
      else if (event.velocityY < -700) down = false;
      else down = wasDown ? y.value > open * 0.72 : y.value > open * 0.28;
      y.value = withSpring(down ? open : 0, spring(event.velocityY));
    });

  const tap = Gesture.Tap()
    .maxDistance(10)
    .onEnd((_event, success) => {
      if (success) y.value = withSpring(y.value > open / 2 ? 0 : open, spring(0));
    });

  const gesture = Gesture.Race(pan, tap);

  // The page is exactly as tall as the room it has when fully down (top of the screen to just above the
  // bead), so nothing of it is ever above the screen at rest-down. Its bottom edge: level with the bead
  // once pulled a little, trailing above it before that.
  const edge = (value) => {
    'worklet';
    return value + hang * Math.min(value / hang, 1);
  };

  const homeStyle = useAnimatedStyle(() => {
    const p = Math.min(y.value / open, 1);
    return {
      transform: reduceMotion ? [] : [{ scale: 1 - 0.06 * p }, { translateY: 14 * p }],
      borderRadius: 30 * p,
    };
  });
  const scrimStyle = useAnimatedStyle(() => ({ opacity: Math.min(y.value / open, 1) * 0.55 }));
  const sheetStyle = useAnimatedStyle(() => ({
    opacity: interpolate(y.value, [0, 3], [0, 1], Extrapolation.CLAMP),
    transform: [{ translateY: edge(y.value) - downBottom }],
  }));
  const cordStyle = useAnimatedStyle(() => ({ height: Math.max(hang - ORB / 2 + y.value + nudge.value, 0) }));

  const orbStyle = useAnimatedStyle(() => {
    const t = Math.min(y.value / hang, 1);
    // Stretched while the page is still catching up, round at either end.
    const pull = reduceMotion ? 0 : Math.sin(Math.PI * t) * 0.22;
    return {
      transform: [{ translateY: y.value + nudge.value }, { scaleY: 1 + pull }, { scaleX: 1 - pull * 0.45 }],
    };
  });
  const haloStyle = useAnimatedStyle(() => ({
    opacity: (1 - Math.min(y.value / 18, 1)) * (0.5 - breath.value * 0.5),
    transform: [{ scale: 1 + breath.value * 0.55 }],
  }));
  const faceStyle = useAnimatedStyle(() => ({ opacity: 1 - Math.min(y.value / (open * 0.5), 1) }));
  const arrowStyle = useAnimatedStyle(() => ({ opacity: Math.min(Math.max((y.value - open * 0.5) / (open * 0.5), 0), 1) }));

  const initials = initialsOf(profile?.fullName) || '·';

  return (
    <View style={styles.root}>
      <Animated.View style={[styles.home, { backgroundColor: theme.colors.background }, homeStyle]}>{children}</Animated.View>

      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.scrim, scrimStyle]} />
      {settled ? <Pressable accessibilityLabel="Close account" style={StyleSheet.absoluteFill} onPress={close} /> : null}

      {/* The cord: from the top of the screen down to the bead, under the page so the page covers it. */}
      <Animated.View
        pointerEvents="none"
        style={[styles.cord, { left: width / 2 - 0.75, backgroundColor: theme.colors.textMuted }, cordStyle]}
      />

      <Animated.View
        pointerEvents="box-none"
        style={[
          styles.sheet,
          { height: downBottom, borderBottomLeftRadius: SHEET_RADIUS, borderBottomRightRadius: SHEET_RADIUS },
          theme.materials.shadow.lg,
          sheetStyle,
        ]}
      >
        <View style={[styles.sheetClip, { borderBottomLeftRadius: SHEET_RADIUS, borderBottomRightRadius: SHEET_RADIUS }]}>
          <ProfileScreen onClose={close} />
        </View>
      </Animated.View>

      <GestureDetector gesture={gesture}>
        <Animated.View
          accessible
          accessibilityRole="button"
          accessibilityLabel="Account"
          accessibilityHint="Pull down, or double tap, to open your account"
          onAccessibilityTap={() => {
            y.value = withSpring(y.value > open / 2 ? 0 : open, spring(0));
          }}
          style={[styles.grab, { left: width / 2 - GRAB / 2, top: hang - GRAB / 2, width: GRAB, height: GRAB }, orbStyle]}
        >
          <Animated.View
            pointerEvents="none"
            style={[styles.halo, { backgroundColor: theme.colors.primary }, haloStyle]}
          />
          <View style={[styles.orb, { backgroundColor: theme.colors.primary }, theme.materials.button.glow]}>
            <View style={[styles.ring, { borderColor: 'rgba(255,255,255,0.45)' }]} />
            <Animated.View pointerEvents="none" style={[styles.face, faceStyle]}>
              <Text style={[theme.textStyles.bodyStrong, { color: theme.colors.onPrimary }]}>{initials}</Text>
            </Animated.View>
            <Animated.View pointerEvents="none" style={[styles.arrow, arrowStyle]}>
              <View style={styles.up}>
                <ChevronRightIcon size={22} color={theme.colors.onPrimary} />
              </View>
            </Animated.View>
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  home: {
    flex: 1,
    overflow: 'hidden',
  },
  scrim: {
    backgroundColor: '#000',
  },
  cord: {
    position: 'absolute',
    top: 0,
    width: 1.5,
    opacity: 0.55,
  },
  sheet: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  sheetClip: {
    flex: 1,
    overflow: 'hidden',
  },
  grab: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    width: ORB,
    height: ORB,
    borderRadius: ORB / 2,
  },
  orb: {
    width: ORB,
    height: ORB,
    borderRadius: ORB / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: ORB / 2,
    borderWidth: 1.5,
  },
  face: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrow: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  up: {
    transform: [{ rotate: '-90deg' }],
  },
});
