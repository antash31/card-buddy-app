// #genai: The wallet — your cards in a row you can swipe through, one in front and its neighbours turned
// toward it on either side.
//
// Everything is driven by the scroll position, not by taps: each card's size, tilt, height and
// brightness are a function of how far it is from the centre, so the row feels like one object that
// is being turned, and a half-finished swipe is a half-finished animation. The scroll view snaps one
// card at a time with the native deceleration, so a flick always lands on a card.
//
// Why a row and not a stack: in a stack the cards behind are slivers, and a sliver is hard to hit. Here
// a neighbour shows a good third of itself, so it is both a target and a hint that there is more. A tap
// on a neighbour glides to it; a tap on the centre card opens it; and under the row the card's name and
// the dots follow the scroll, so a swipe is confirmed in three places at once.
import { useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

import { CardArt } from '@/components/brand/CardArt';
import { PressableScale } from '@/components/motion/PressableScale';
import { useReduceMotion } from '@/hooks/useMotionPreferences';
import { fireHaptic } from '@/lib/haptics';
import { useTheme } from '@/providers/ThemeProvider';

const MAX_WIDTH = 300;
const GAP = 14;
/** Past this many cards the dots stop being useful and a count takes over. */
const MAX_DOTS = 8;

function CarouselCard({ card, index, scrollX, interval, width, reduceMotion, isActive, onPress }) {
  const theme = useTheme();

  const style = useAnimatedStyle(() => {
    // 0 when this card is centred, -1 / +1 when it is one card to the right / left.
    const d = (scrollX.value - index * interval) / interval;
    const near = Math.abs(d);

    return {
      opacity: interpolate(near, [0, 1, 2], [1, 0.6, 0.25], Extrapolation.CLAMP),
      transform: [
        { perspective: 900 },
        { translateY: interpolate(near, [0, 1], [0, 14], Extrapolation.CLAMP) },
        { rotateY: reduceMotion ? '0deg' : `${interpolate(d, [-1, 0, 1], [32, 0, -32], Extrapolation.CLAMP)}deg` },
        { scale: interpolate(near, [0, 1, 2], [1, 0.84, 0.74], Extrapolation.CLAMP) },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        { width, marginRight: GAP, borderRadius: Math.round(width * 0.1) },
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
      </PressableScale>
    </Animated.View>
  );
}

/** The card's name and bank, fading through each other as the row moves. */
function Caption({ card, index, scrollX, interval, active }) {
  const theme = useTheme();

  const style = useAnimatedStyle(() => {
    const d = (scrollX.value - index * interval) / interval;
    return {
      opacity: interpolate(Math.abs(d), [0, 0.6], [1, 0], Extrapolation.CLAMP),
      transform: [{ translateX: interpolate(d, [-1, 0, 1], [18, 0, -18], Extrapolation.CLAMP) }],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden={index !== active}
      importantForAccessibility={index === active ? 'yes' : 'no-hide-descendants'}
      style={[styles.caption, style]}
    >
      <Text numberOfLines={1} style={[theme.textStyles.bodyStrong, { color: theme.colors.text }]}>
        {card.cardName}
      </Text>
      <Text numberOfLines={1} style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>
        {card.bank}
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
        contentContainerStyle={{ paddingHorizontal: sidePadding, paddingTop: 18, paddingBottom: 26 }}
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
          <View style={[styles.captions, { height: 44 }]}>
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
