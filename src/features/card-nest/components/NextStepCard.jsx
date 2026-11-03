// #genai: The Card Nest's guide — one step at a time from "I added my cards" to a set-up wallet.
//
// It carries the screen's one primary button, so the brightest thing on the home screen is always
// the most useful next action. Above it, a four-part track says how far along the set-up is and the
// step's own icon matches the tool row it opens, so the user can see where the button leads before
// pressing it. "Not now" moves on to the next step for this session; nothing is lost by skipping.
//
// When a step is finished the track fills (a spring, left to right) and the next step's copy
// arrives in place, so finishing a tool and coming back reads as visible progress.
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';

import { PrimaryButton } from '@/components/actions/PrimaryButton';
import { TextLink } from '@/components/actions/TextLink';
import { ArrowRightIcon, AuditIcon, CheckIcon, CoinsIcon, GridIcon, PlusIcon, ShieldIcon } from '@/components/icons';
import { Reveal } from '@/components/motion/Reveal';
import { Surface } from '@/components/surfaces/Surface';
import { useReduceMotion } from '@/hooks/useMotionPreferences';
import { useTheme } from '@/providers/ThemeProvider';
import { springs, stagger, timings } from '@/theme/motion';

import { COMPLETE_COPY, stepCopy } from '../lib/guide';

const STEP_ICONS = { cards: PlusIcon, audit: AuditIcon, limits: ShieldIcon, points: CoinsIcon, complete: GridIcon };

function Segment({ done, index }) {
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  const fill = useSharedValue(0);

  useEffect(() => {
    const target = done ? 1 : 0;
    fill.value = withDelay(
      stagger(index, 90),
      reduceMotion ? withTiming(target, { duration: timings.base }) : withSpring(target, springs.liquid),
    );
  }, [done, fill, index, reduceMotion]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${Math.max(0, Math.min(1, fill.value)) * 100}%` }));

  return (
    <View style={[styles.segment, { backgroundColor: theme.materials.inset.background }]}>
      <Animated.View style={[styles.segmentFill, { backgroundColor: theme.colors.primary }, fillStyle]} />
    </View>
  );
}

export function NextStepCard({ guide }) {
  const theme = useTheme();
  const router = useRouter();

  if (!guide.ready) return null;

  const step = guide.next;
  // Nothing left to ask, but a step was only put off (not done): stay out of the way.
  if (!step && !guide.complete) return null;

  const copy = step ? stepCopy(step) : COMPLETE_COPY;
  const Icon = STEP_ICONS[step ? step.id : 'complete'];
  const progressLabel = guide.complete ? 'All set' : `${guide.doneCount} of ${guide.total} done`;

  return (
    <Surface tone="glass" shadow="lg" contentStyle={{ gap: theme.spacing.lg }}>
      <View
        accessible
        accessibilityLabel={`Wallet set-up, ${guide.doneCount} of ${guide.total} steps done`}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: guide.total, now: guide.doneCount }}
        style={{ gap: theme.spacing.md }}
      >
        <View style={styles.labels}>
          <Text style={[theme.textStyles.micro, { color: theme.colors.primary }]}>
            {guide.complete ? 'Wallet set-up' : 'Your next step'}
          </Text>
          <View style={[styles.labels, { gap: theme.spacing.xs }]}>
            {guide.complete ? <CheckIcon size={12} color={theme.colors.success} strokeWidth={2.6} /> : null}
            <Text style={[theme.textStyles.micro, { color: guide.complete ? theme.colors.success : theme.colors.textMuted }]}>
              {progressLabel}
            </Text>
          </View>
        </View>
        <View style={[styles.track, { gap: theme.spacing.xs + 2 }]}>
          {guide.steps.map((item, index) => (
            <Segment key={item.id} index={index} done={item.state === 'done'} />
          ))}
        </View>
      </View>

      {/* Keyed by step, so a finished step hands over to the next one with a fresh entrance. */}
      <Reveal key={step?.id ?? 'complete'} distance={10} style={{ gap: theme.spacing.lg }}>
        <View style={[styles.head, { gap: theme.spacing.md }]}>
          <View style={[styles.tile, { backgroundColor: theme.colors.primarySubtle, borderRadius: theme.radius.md }]}>
            <Icon size={22} color={theme.colors.primary} />
          </View>
          <View style={[styles.copy, { gap: theme.spacing.xs }]}>
            <Text style={[theme.textStyles.heading, { color: theme.colors.text }]}>{copy.title}</Text>
            <Text style={[theme.textStyles.label, { color: theme.colors.textMuted }]}>{copy.body}</Text>
          </View>
        </View>

        <View style={{ gap: theme.spacing.md }}>
          <PrimaryButton label={copy.action} trailingIcon={ArrowRightIcon} onPress={() => router.push(copy.route)} />
          {step && step.id !== 'cards' ? (
            <TextLink label="Not now" align="center" tone="muted" onPress={() => guide.skip(step.id)} />
          ) : null}
        </View>
      </Reveal>
    </Surface>
  );
}

const styles = StyleSheet.create({
  labels: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  track: {
    flexDirection: 'row',
  },
  segment: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  segmentFill: {
    height: '100%',
    borderRadius: 3,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  tile: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
  },
});
