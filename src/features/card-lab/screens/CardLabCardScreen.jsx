// #genai: One card's page, in three tabs:
//   Rewards       how it earns, where it earns more, limits, what earns nothing, spending points
//   Transactions  the latest tracked buys on this card
//   Benefits      what it costs, milestones and prizes, gifts, lounges, other free things, every other charge
//
// The page states the rules; it never says how far along someone is. Hard words are explained once,
// under the first thing that uses them (see `cardView`). Removing the card is the last thing on the page.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { IconButton } from '@/components/actions/IconButton';
import { SecondaryButton } from '@/components/actions/SecondaryButton';
import { CardArt } from '@/components/brand/CardArt';
import { FormBanner } from '@/components/forms/FormBanner';
import { ArrowLeftIcon } from '@/components/icons';
import { AppScreen } from '@/components/layout/AppScreen';
import { ScreenSkeleton } from '@/components/motion/Skeleton';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { useRemoveCard } from '@/features/card-nest/hooks/useNest';
import { useTheme } from '@/providers/ThemeProvider';

import { CardTabs } from '../components/CardTabs';
import { BenefitsPanel } from '../components/BenefitsPanel';
import { RewardsPanel } from '../components/RewardsPanel';
import { TransactionsPanel } from '../components/TransactionsPanel';
import { useCardDetails, useCardLab } from '../hooks/useCardLab';
import { cardView } from '../lib/cardLabCopy';

function BackButton() {
  const router = useRouter();

  return (
    <IconButton
      accessibilityLabel="Back"
      icon={ArrowLeftIcon}
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      style={{ alignSelf: 'flex-start' }}
    />
  );
}

export function CardLabCardScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const { userCardId } = useLocalSearchParams();
  const lab = useCardLab();
  const details = useCardDetails(userCardId);
  const [tab, setTab] = useState('rewards');

  if (lab.isPending || (lab.error && !lab.data)) {
    return (
      <AppScreen>
        <BackButton />
        {lab.error ? (
          <>
            <FormBanner message={lab.error.message} />
            <SecondaryButton label="Try again" onPress={lab.refetch} />
          </>
        ) : (
          <ScreenSkeleton />
        )}
      </AppScreen>
    );
  }

  const card = lab.data.cards.find((each) => each.userCardId === userCardId);

  if (!card) {
    return (
      <AppScreen>
        <BackButton />
        <ScreenHeader title="We could not find this card" />
        <SecondaryButton label="See all your cards" onPress={() => router.replace('/')} />
      </AppScreen>
    );
  }

  const view = cardView(card);
  // The same space AppScreen puts between its children, so a panel reads like the page around it.
  const panelStyle = { gap: theme.spacing.lg + theme.spacing.xs };

  return (
    <AppScreen>
      <BackButton />
      {/* The card carries its own name and bank; saying them again as a title would be the third time. */}
      <View style={{ alignItems: 'center' }}>
        <CardArt
          width={Math.min(300, Math.round(screenWidth * 0.78))}
          bank={card.bank}
          network={card.network}
          title={card.cardName}
          subtitle={card.bank}
          accessibilityLabel={`${card.cardName}, ${card.bank}`}
        />
      </View>

      {lab.error ? <FormBanner message={lab.error.message} /> : null}

      <CardTabs value={tab} onChange={setTab} />

      {/* Each tab's content eases in when it opens, so the switch reads as one movement with the tab. */}
      {tab === 'rewards' ? (
        <Animated.View key="rewards" entering={FadeInDown.duration(240)} style={panelStyle}>
          <RewardsTab details={details} />
        </Animated.View>
      ) : null}

      {tab === 'transactions' ? (
        <Animated.View key="transactions" entering={FadeInDown.duration(240)} style={panelStyle}>
          <TransactionsPanel userCardId={card.userCardId} />
        </Animated.View>
      ) : null}

      {tab === 'benefits' ? (
        <Animated.View key="benefits" entering={FadeInDown.duration(240)} style={panelStyle}>
          <BenefitsPanel view={view} details={details.data} />
          {details.error && !details.data ? <FormBanner message={details.error.message} /> : null}
        </Animated.View>
      ) : null}

      <RemoveCard card={card} />
    </AppScreen>
  );
}

function RemoveCard({ card }) {
  const router = useRouter();
  const remove = useRemoveCard();
  const [asking, setAsking] = useState(false);

  if (!asking) return <SecondaryButton label="Remove card" onPress={() => setAsking(true)} />;

  return (
    <>
      {remove.error ? <FormBanner message={remove.error.message} /> : null}
      <SecondaryButton
        label={`Remove ${card.cardName}`}
        loading={remove.isPending}
        onPress={() => remove.mutate(card.userCardId, { onSuccess: () => router.replace('/') })}
      />
      <SecondaryButton label="Keep it" onPress={() => setAsking(false)} />
    </>
  );
}

function RewardsTab({ details }) {
  if (details.error && !details.data) {
    return (
      <>
        <FormBanner message={details.error.message} />
        <SecondaryButton label="Try again" onPress={details.refetch} />
      </>
    );
  }
  if (details.isPending) return <ScreenSkeleton variant="list" />;
  return <RewardsPanel details={details.data} />;
}
