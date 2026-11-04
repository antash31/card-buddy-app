// #genai: The three tabs on a card's page — Rewards, Transactions, Benefits — as one rectangular segmented
// control. Each tab is an icon over its label; the open one is a blue rectangle that slides to it on a
// spring (the same single object moving, not three things changing colour). Each tab's colour follows the
// rectangle as it passes, so the label is never dark-on-dark halfway through.
//
// Three equal shares of the row, so every label fits on a narrow phone and every tab is thumb-sized.
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { CoinsIcon, GiftIcon, ReceiptIcon } from '@/components/icons';
import { PressableScale } from '@/components/motion/PressableScale';
import { useReduceMotion } from '@/hooks/useMotionPreferences';
import { useTheme } from '@/providers/ThemeProvider';
import { springs, timings } from '@/theme/motion';

export const CARD_TABS = [
  { key: 'rewards', label: 'Rewards', Icon: CoinsIcon },
  { key: 'transactions', label: 'Transactions', Icon: ReceiptIcon },
  { key: 'benefits', label: 'Benefits', Icon: GiftIcon },
];

const INSET = 4;
const HEIGHT = 64;

export function CardTabs({ value, onChange }) {
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  const [width, setWidth] = useState(0);

  const index = Math.max(CARD_TABS.findIndex((tab) => tab.key === value), 0);
  const segment = width ? (width - INSET * 2) / CARD_TABS.length : 0;

  const x = useSharedValue(0);
  const placed = useSharedValue(false);

  useEffect(() => {
    if (!segment) return;
    const target = index * segment;
    if (!placed.value) {
      // First measurement: be in place, do not slide in from the left.
      x.value = target;
      placed.value = true;
    } else {
      x.value = reduceMotion ? withTiming(target, { duration: timings.fast }) : withSpring(target, springs.snappy);
    }
  }, [index, segment, reduceMotion, x, placed]);

  const lens = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View
      accessibilityRole="tablist"
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={[
        styles.track,
        { backgroundColor: theme.materials.inset.background, borderColor: theme.colors.border },
      ]}
    >
      {segment ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.lens,
            { width: segment, backgroundColor: theme.colors.primary },
            theme.materials.shadow.sm,
            lens,
          ]}
        />
      ) : null}

      {CARD_TABS.map((tab, tabIndex) => (
        <TabItem
          key={tab.key}
          tab={tab}
          index={tabIndex}
          selected={tab.key === value}
          x={x}
          segment={segment}
          onPress={() => onChange(tab.key)}
        />
      ))}
    </View>
  );
}

function TabItem({ tab, index, selected, x, segment, onPress }) {
  const theme = useTheme();

  // 1 when the rectangle is exactly under this tab, 0 once it is a full tab away.
  const near = (value) => {
    'worklet';
    // Until the bar has been measured there is no rectangle yet, so every tab shows as resting.
    return segment ? Math.max(0, 1 - Math.abs(value / segment - index)) : 0;
  };

  const labelStyle = useAnimatedStyle(() => ({
    color: interpolateColor(near(x.value), [0, 1], [theme.colors.textMuted, theme.colors.onPrimary]),
  }));
  const restingIcon = useAnimatedStyle(() => ({ opacity: 1 - near(x.value) }));
  const activeIcon = useAnimatedStyle(() => ({ opacity: near(x.value) }));

  return (
    <PressableScale
      accessibilityRole="tab"
      accessibilityLabel={tab.label}
      accessibilityState={{ selected }}
      haptic="selection"
      onPress={onPress}
      scaleTo={0.97}
      dimTo={0.92}
      hitSlop={0}
      style={styles.tab}
    >
      <View style={styles.icon}>
        <Animated.View style={restingIcon}>
          <tab.Icon size={21} color={theme.colors.textMuted} strokeWidth={1.7} />
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, activeIcon]}>
          <tab.Icon size={21} color={theme.colors.onPrimary} strokeWidth={2} />
        </Animated.View>
      </View>
      <Animated.Text
        numberOfLines={1}
        style={[styles.label, { fontFamily: selected ? theme.fonts.text.semibold : theme.fonts.text.medium }, labelStyle]}
      >
        {tab.label}
      </Animated.Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  track: {
    height: HEIGHT,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth * 2,
    padding: INSET,
    flexDirection: 'row',
  },
  lens: {
    position: 'absolute',
    top: INSET,
    left: INSET,
    height: HEIGHT - INSET * 2 - StyleSheet.hairlineWidth * 4,
    borderRadius: 14,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  icon: {
    width: 21,
    height: 21,
  },
  label: {
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: 0.1,
  },
});
