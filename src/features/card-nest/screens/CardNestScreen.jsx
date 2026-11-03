// #genai: The user's active wallet — a stack of their cards, and a list to manage them.
//
// The screen is the reference's "Cards" screen: a header with a glass "+" lens, the cards stacked
// up top (the selected one in front), and a labelled list of soft cards below. Adding a card is a
// header action (and its own tab) once the nest has anything in it; the empty state is the
// exception, because a nest with nothing in it has exactly one useful next action.
//
// Under the stack sits the guide (`NextStepCard`): the one primary button on this screen, always
// pointed at the most useful thing to do next, with the matching tool row tagged "Next" below it.
// While the nest loads, the screen holds its shape with placeholders instead of a spinner, and a
// removed card folds out of the list while the others close the gap.
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated';

import { TOOL_ROW_TILE } from '@/components/actions/ToolRow';
import { IconButton } from '@/components/actions/IconButton';
import { PrimaryButton } from '@/components/actions/PrimaryButton';
import { CardArt } from '@/components/brand/CardArt';
import { FormBanner } from '@/components/forms/FormBanner';
import { PlusIcon } from '@/components/icons';
import { AppScreen } from '@/components/layout/AppScreen';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { SectionLabel } from '@/components/layout/SectionLabel';
import { Reveal } from '@/components/motion/Reveal';
import { WalletSkeleton } from '@/components/motion/Skeleton';
import { Rule } from '@/components/surfaces/Rule';
import { Surface } from '@/components/surfaces/Surface';
import { CardFinderPrompt } from '@/features/card-finder/components/CardFinderPrompt';
import { CardLabRow } from '@/features/card-lab/components/CardLabRow';
import { CardFinderRow } from '@/features/card-finder/components/CardFinderRow';
import { CreditHealthRow } from '@/features/credit-health/components/CreditHealthRow';
import { PointsBankRow } from '@/features/points-bank/components/PointsBankRow';
import { WalletToolsCard } from '@/features/wallet/components/WalletToolsCard';
import { useTheme } from '@/providers/ThemeProvider';
import { useAuthStore } from '@/store/authStore';
import { stagger } from '@/theme/motion';

import { NestCardRow } from '../components/NestCardRow';
import { NextStepCard } from '../components/NextStepCard';
import { WalletStack } from '../components/WalletStack';
import { useMyCards, useRemoveCard } from '../hooks/useNest';
import { useWalletGuide } from '../hooks/useWalletGuide';

export function CardNestScreen() {
  const theme = useTheme();
  const router = useRouter();
  const profile = useAuthStore((state) => state.profile);

  const nest = useMyCards();
  const remove = useRemoveCard();
  const [confirmingId, setConfirmingId] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [banner, setBanner] = useState(null);

  const cards = nest.data?.cards ?? [];
  const empty = nest.isSuccess && cards.length === 0;
  const firstName = profile?.fullName?.split(' ')[0];

  const guide = useWalletGuide(cards.length);
  const nextId = guide.ready ? guide.next?.id : undefined;
  // A step that was only put off leaves nothing to show; the card fades and the sections below settle.
  const showGuide = guide.ready && (guide.next !== null || guide.complete);
  const badgeFor = (id) => (nextId === id ? 'Next' : undefined);

  // The selection survives a removal gracefully: if the chosen card is gone, fall back to the first.
  const activeId = cards.some((card) => card.userCardId === selectedId)
    ? selectedId
    : cards[0]?.userCardId;

  const openDetails = (card) =>
    router.push({ pathname: '/card-details', params: { userCardId: card.userCardId } });

  const confirmRemove = (card) => {
    setBanner(null);
    remove.mutate(card.userCardId, {
      onSuccess: () => {
        setConfirmingId(null);
        setBanner({ tone: 'success', message: `${card.cardName} is no longer in your nest.` });
      },
      onError: (error) => setBanner({ tone: 'error', message: error.message }),
    });
  };

  return (
    <AppScreen
      refreshControl={
        <RefreshControl
          refreshing={nest.isRefetching}
          onRefresh={nest.refetch}
          tintColor={theme.colors.textMuted}
          colors={[theme.colors.primary]}
        />
      }
    >
      <ScreenHeader
        eyebrow="Wallet"
        title="Card Nest"
        description={
          firstName
            ? `${firstName}, this is the set Card Buddy scores against. Keep it honest and the advice stays accurate.`
            : 'The cards you actually hold. Card Buddy scores every recommendation against this list.'
        }
        trailing={
          <IconButton
            accessibilityLabel="Add a card"
            icon={PlusIcon}
            onPress={() => router.push('/add-card')}
          />
        }
      />

      {banner ? <FormBanner message={banner.message} tone={banner.tone} /> : null}
      {nest.error ? <FormBanner message={nest.error.message} /> : null}

      {nest.isPending ? <WalletSkeleton /> : null}

      {empty ? (
        <Reveal delay={stagger(4)}>
          <Surface tone="raised" contentStyle={{ gap: theme.spacing.xl, alignItems: 'stretch' }}>
            <View style={styles.sample}>
              <View style={styles.sampleCard}>
                <CardArt
                  width={188}
                  tone="blue"
                  monogram="+"
                  network="YOUR CARD"
                  title="Nothing in the nest yet"
                />
              </View>
            </View>

            <View style={{ gap: theme.spacing.sm }}>
              <Text style={[theme.textStyles.heading, { color: theme.colors.text }]}>
                Add the cards in your wallet
              </Text>
              <Text style={[theme.textStyles.body, { color: theme.colors.textMuted }]}>
                Card Buddy only ever recommends from this list, so a card you leave out is a card it
                will never suggest — and one you add by mistake will skew every comparison.
              </Text>
            </View>

            <PrimaryButton
              label="Find your first card"
              icon={PlusIcon}
              onPress={() => router.push('/add-card')}
            />
          </Surface>
        </Reveal>
      ) : null}

      {empty ? (
        <Reveal delay={stagger(5)}>
          <CardFinderPrompt />
        </Reveal>
      ) : null}

      {cards.length ? (
        <>
          <Reveal delay={stagger(3)}>
            <WalletStack
              cards={cards}
              selectedId={activeId}
              onSelect={(card) => setSelectedId(card.userCardId)}
              onOpen={openDetails}
            />
          </Reveal>

          {showGuide ? (
            <Animated.View exiting={FadeOut.duration(220)}>
              <Reveal delay={stagger(4)}>
                <NextStepCard guide={guide} />
              </Reveal>
            </Animated.View>
          ) : null}

          <Animated.View layout={SETTLE}>
            <Reveal delay={stagger(5)} style={{ gap: theme.spacing.md }}>
              <SectionLabel label="Wallet tools" />
              <WalletToolsCard auditBadge={badgeFor('audit')}>
                {({ auditDone }) => <CardFinderRow auditDone={auditDone} />}
              </WalletToolsCard>
            </Reveal>
          </Animated.View>

          <Animated.View layout={SETTLE}>
            <Reveal delay={stagger(6)} style={{ gap: theme.spacing.md }}>
              <SectionLabel label="Credit & rewards" />
              <Surface padded={false}>
                <CreditHealthRow badge={badgeFor('limits')} />
                <Rule inset={theme.spacing.lg + TOOL_ROW_TILE + theme.spacing.md} />
                <PointsBankRow badge={badgeFor('points')} />
                <Rule inset={theme.spacing.lg + TOOL_ROW_TILE + theme.spacing.md} />
                <CardLabRow />
              </Surface>
            </Reveal>
          </Animated.View>

          <Animated.View layout={SETTLE} style={{ gap: theme.spacing.md }}>
            <SectionLabel label="Your cards" count={cards.length} />

            <View style={{ gap: theme.spacing.md }}>
              {cards.map((card, index) => (
                <Animated.View
                  key={card.userCardId}
                  exiting={FadeOut.duration(220)}
                  layout={SETTLE}
                >
                  <NestCardRow
                    card={card}
                    index={index}
                    selected={card.userCardId === activeId}
                    confirming={confirmingId === card.userCardId}
                    removing={remove.isPending && remove.variables === card.userCardId}
                    onSelect={() => setSelectedId(card.userCardId)}
                    onDetails={() => openDetails(card)}
                    onAskRemove={() => {
                      setBanner(null);
                      setConfirmingId(card.userCardId);
                    }}
                    onCancel={() => setConfirmingId(null)}
                    onConfirm={() => confirmRemove(card)}
                  />
                </Animated.View>
              ))}
            </View>
          </Animated.View>
        </>
      ) : null}
    </AppScreen>
  );
}

// How sections and rows move into a gap left by a removed card or a put-off guide step.
const SETTLE = LinearTransition.springify().dampingRatio(1).duration(400);

const styles = StyleSheet.create({
  sample: {
    alignItems: 'center',
    paddingTop: 8,
  },
  sampleCard: {
    transform: [{ rotate: '-4deg' }],
    opacity: 0.95,
  },
});
