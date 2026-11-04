// #genai: One card's page, in three tabs:
//   Rewards       how it earns, where it earns more, limits, what earns nothing, spending points
//   Fees & perks  what it costs, prizes, gifts, lounges, other free things, and every other charge
//   Transactions  the latest tracked buys on this card
//
// The page states the rules; it never says how far along someone is. Hard words are explained once,
// under the first thing that uses them (see `cardView`). Removing the card is the last thing on the page.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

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
import { ChargesSection } from '../components/ChargesSection';
import { CostCard } from '../components/CostCard';
import { LabSection } from '../components/LabSection';
import { RewardsPanel } from '../components/RewardsPanel';
import { TransactionsPanel } from '../components/TransactionsPanel';
import { useCardDetails, useCardLab } from '../hooks/useCardLab';
import { SOURCE_NOTE, cardView } from '../lib/cardLabCopy';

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

  return (
    <AppScreen>
      <BackButton />
      <ScreenHeader title={card.cardName} titleLines={3} />

      <View style={{ alignItems: 'flex-start' }}>
        <CardArt width={260} bank={card.bank} network={card.network} title={card.cardName} subtitle={card.bank} />
      </View>

      {lab.error ? <FormBanner message={lab.error.message} /> : null}

      <CardTabs value={tab} onChange={setTab} />

      {tab === 'rewards' ? <RewardsTab details={details} /> : null}

      {tab === 'fees' ? (
        <>
          <CostCard cost={view.cost} />

          {view.sections.map((section) => (
            <LabSection key={section.key} section={section} />
          ))}

          {view.missing ? <Text style={[theme.textStyles.body, { color: theme.colors.textMuted }]}>{view.missing}</Text> : null}

          {details.data ? <ChargesSection charges={details.data.charges} /> : null}
          {details.error && !details.data ? <FormBanner message={details.error.message} /> : null}

          <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>{SOURCE_NOTE}</Text>
        </>
      ) : null}

      {tab === 'transactions' ? <TransactionsPanel userCardId={card.userCardId} /> : null}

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
