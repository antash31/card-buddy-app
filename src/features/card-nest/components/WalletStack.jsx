// #genai: The wallet — your cards in a row you swipe through, like a lens pulling focus from one to the next.
//
// Everything is a function of the scroll position, not of taps, so a half-finished swipe is a
// half-finished animation:
//   - the card in front is sharp, lifted and level; its neighbours are smaller, lower, turned toward it,
//     swaying a few degrees and soft with depth-of-field blur that clears as they arrive,
//   - neighbours are drawn in toward the centre as they scale, so each shows a good third of itself: a
//     target big enough to hit and a hint that there is more,
//   - behind the row a wash of the card's own colour crossfades with the swipe, so the screen changes
//     light as well as cards,
//   - under the row the card's name sinks out of sight as the card leaves and rises into place as the
//     next one arrives, and the dots stretch with the scroll.
// The scroll view snaps one card at a time with the native deceleration, so a flick always lands on a card.
// A tap on a neighbour glides to it; a tap on the centre card opens it.
import { BlurView } from 'expo-blur';
import { useRef, useState } from 'react';
import { Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedProps,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { CardArt } from '@/components/brand/CardArt';
import { cardHeight, toneForBank } from '@/components/brand/cardTone';
import { PressableScale } from '@/components/motion/PressableScale';
import { useReduceMotion, useReduceTransparency } from '@/hooks/useMotionPreferences';
import { fireHaptic } from '@/lib/haptics';
import { useTheme } from '@/providers/ThemeProvider';

const MAX_WIDTH = 300;
const GAP = 14;
/** Past this many cards the dots stop being useful and a count takes over. */
const MAX_DOTS = 8;

const AnimatedBlur = Animated.createAnimatedComponent(BlurView);
const CAN_BLUR = Platform.OS !== 'android';

function CarouselCard({ card, index, scrollX, interval, width, reduceMotion, isActive, onPress }) {
  const theme = useTheme();
  const reduceTransparency = useReduceTransparency();
  const radius = Math.round(width * 0.1);

  const style = useAnimatedStyle(() => {
    // 0 when this card is centred, -1 / +1 when it is one card to the right / left.
    const d = (scrollX.value - index * interval) / interval;
    const near = Math.min(Math.abs(d), 1);

    return {
      opacity: interpolate(Math.abs(d), [0, 1, 2], [1, 0.72, 0.3], Extrapolation.CLAMP),
      transform: [
        { perspective: 900 },
        // Drawn in toward the centre, so a neighbour shows a good third of itself.
        { translateX: d * interval * 0.16 },
        // The front card floats a little; the others settle lower.
        { translateY: -6 * (1 - near) + 22 * near },
        { rotateY: reduceMotion ? '0deg' : `${interpolate(d, [-1, 0, 1], [26, 0, -26], Extrapolation.CLAMP)}deg` },
        { rotateZ: reduceMotion ? '0deg' : `${interpolate(d, [-1, 0, 1], [4, 0, -4], Extrapolation.CLAMP)}deg` },
        { scale: interpolate(Math.abs(d), [0, 1, 2], [1.02, 0.8, 0.68], Extrapolation.CLAMP) },
      ],
    };
  });

  // Depth of field: soft while away, clear on arrival.
  const blurProps = useAnimatedProps(() => {
    const d = (scrollX.value - index * interval) / interval;
    return { intensity: interpolate(Math.abs(d), [0, 0.7], [0, 40], Extrapolation.CLAMP) };
  });

  return (
    <Animated.View
      style={[
        { width, marginRight: GAP, borderRadius: radius },
        // Matches CardArt's corner radius so the cast shadow is rounded too (web draws it as a box).
        theme.materials.shadow.md,
        style,
      ]}
    >
      <PressableScale
        accessibilityLabel={`${card.cardName}, ${card.bank}${isActive ? '. Opens details' : '. Bring to front'}`}
        haptic={isActive ? 'light' : false}
        onPress={onPress}
        scaleTo={0.985}
        dimTo={0.96}
        hitSlop={0}
      >
        <CardArt
          width={width}
          bank={card.bank}
          ghost={isActive}
          network={card.network}
          title={card.cardName}
          subtitle={card.bank}
        />
        {CAN_BLUR && !reduceTransparency ? (
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]}>
            <AnimatedBlur
              animatedProps={blurProps}
              intensity={0}
              tint={theme.materials.mode === 'dark' ? 'dark' : 'light'}
              style={StyleSheet.absoluteFill}
            />
          </View>
        ) : null}
      </PressableScale>
    </Animated.View>
  );
}

/** A wash of the card's own colour behind the row; it crossfades with the swipe so the light changes too. */
function Glow({ card, index, scrollX, interval, width, height, top }) {
  const theme = useTheme();
  const color = theme.materials.cardTones[toneForBank(card.bank)].colors[0];
  const id = `glow-${index}`;

  const style = useAnimatedStyle(() => {
    const d = (scrollX.value - index * interval) / interval;
    return { opacity: interpolate(Math.abs(d), [0, 0.9], [1, 0], Extrapolation.CLAMP) };
  });

  return (
    <Animated.View pointerEvents="none" style={[styles.glow, { width, height, top, marginLeft: -width / 2 }, style]}>
      <Svg width={width} height={height}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={color} stopOpacity={theme.materials.mode === 'dark' ? 0.42 : 0.38} />
            <Stop offset="0.55" stopColor={color} stopOpacity={0.12} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={width} height={height} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

/** The card's name and bank: they sink away as the card leaves and rise into place as the next arrives. */
function Caption({ card, index, scrollX, interval, active }) {
  const theme = useTheme();

  const style = useAnimatedStyle(() => {
    const d = (scrollX.value - index * interval) / interval;
    const near = Math.min(Math.abs(d), 1);
    return {
      opacity: interpolate(Math.abs(d), [0, 0.5], [1, 0], Extrapolation.CLAMP),
      transform: [{ translateY: near * 34 }, { scale: 1 - near * 0.06 }],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden={index !== active}
      importantForAccessibility={index === active ? 'yes' : 'no-hide-descendants'}
      style={[styles.caption, style]}
    >
      <Text numberOfLines={1} style={[theme.textStyles.heading, { color: theme.colors.text }]}>
        {card.cardName}
      </Text>
      <Text numberOfLines={1} style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>
        {[card.bank, card.network].filter(Boolean).join(' · ')}
      </Text>
    </Animated.View>
  );
}

function Dot({ index, scrollX, interval }) {
  const theme = useTheme();

  // These are tiny, so the width is animated directly: the active one stretches into a bar.
  const style = useAnimatedStyle(() => {
    const near = Math.abs(scrollX.value / interval - index);
    return {
      width: interpolate(near, [0, 1], [22, 6], Extrapolation.CLAMP),
      opacity: interpolate(near, [0, 1], [1, 0.3], Extrapolation.CLAMP),
    };
  });

  return <Animated.View style={[styles.dot, { backgroundColor: theme.colors.primary }, style]} />;
}

export function WalletStack({ cards, onOpen }) {
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  const { width: screenWidth } = useWindowDimensions();
  const scroller = useRef(null);

  const width = Math.min(Math.round(screenWidth * 0.7), MAX_WIDTH);
  const interval = width + GAP;
  const sidePadding = (screenWidth - width) / 2;
  // The wash is centred on the front card.
  // An ellipse, wider than tall, so it never reaches up to the title.
  const glowWidth = Math.round(width * 2.1);
  const glowHeight = Math.round(cardHeight(width) * 1.6);
  const glowTop = 18 + cardHeight(width) / 2 - glowHeight / 2;

  const scrollX = useSharedValue(0);
  const lastIndex = useSharedValue(0);
  const [active, setActive] = useState(0);

  const goTo = (index) => {
    const next = Math.max(0, Math.min(cards.length - 1, index));
    scroller.current?.scrollTo({ x: next * interval, animated: true });
  };

  const onChange = (index) => {
    setActive(index);
    fireHaptic('selection');
  };

  const onScroll = useAnimatedScrollHandler((event) => {
    scrollX.value = event.contentOffset.x;
    const index = Math.round(event.contentOffset.x / interval);
    if (index !== lastIndex.value) {
      lastIndex.value = index;
      runOnJS(onChange)(index);
    }
  });

  // Clamp in case the card the row was on has been removed.
  const current = Math.min(active, cards.length - 1);

  return (
    <View
      accessibilityLabel={`Your cards, ${current + 1} of ${cards.length}`}
      accessibilityRole="adjustable"
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(event) => goTo(current + (event.nativeEvent.actionName === 'increment' ? 1 : -1))}
      style={[styles.root, { marginHorizontal: -theme.metrics.gutter }]}
    >
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {cards.map((card, index) => (
          <Glow key={card.userCardId} card={card} index={index} scrollX={scrollX} interval={interval} width={glowWidth} height={glowHeight} top={glowTop} />
        ))}
      </View>

      <Animated.ScrollView
        ref={scroller}
        horizontal
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={interval}
        snapToAlignment="start"
        scrollEventThrottle={16}
        onScroll={onScroll}
        // The tilted neighbours and their shadows reach past the row's box.
        style={styles.scroller}
        contentContainerStyle={{ paddingHorizontal: sidePadding, paddingTop: 18, paddingBottom: 30 }}
      >
        {cards.map((card, index) => (
          <CarouselCard
            key={card.userCardId}
            card={card}
            index={index}
            scrollX={scrollX}
            interval={interval}
            width={width}
            reduceMotion={reduceMotion}
            isActive={index === current}
            onPress={() => (index === current ? onOpen(card) : goTo(index))}
          />
        ))}
      </Animated.ScrollView>

      {cards.length > 1 ? (
        <View style={styles.footer}>
          <View style={[styles.captions, { height: 58 }]}>
            {cards.map((card, index) => (
              <Caption key={card.userCardId} card={card} index={index} scrollX={scrollX} interval={interval} active={current} />
            ))}
          </View>

          {cards.length <= MAX_DOTS ? (
            <View style={styles.dots}>
              {cards.map((card, index) => (
                <Dot key={card.userCardId} index={index} scrollX={scrollX} interval={interval} />
              ))}
            </View>
          ) : (
            <Text style={[theme.textStyles.micro, { color: theme.colors.textMuted }]}>
              {current + 1} / {cards.length}
            </Text>
          )}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    // Full width: the neighbours run off the screen edges.
  },
  scroller: {
    overflow: 'visible',
    flexGrow: 0,
  },
  footer: {
    alignItems: 'center',
    gap: 10,
  },
  captions: {
    alignSelf: 'stretch',
    alignItems: 'center',
  },
  caption: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 24,
  },
  glow: {
    position: 'absolute',
    left: '50%',
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 6,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
});
