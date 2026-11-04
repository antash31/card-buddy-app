// #genai: Home. The cards stacked, and four doors to the tools. Nothing else.
//
// Tapping the front card opens it; that page is where a card is read and where it is removed. The
// header holds the two other places to go: the account, and adding a card.
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { IconButton } from '@/components/actions/IconButton';
import { PrimaryButton } from '@/components/actions/PrimaryButton';
import { ToolRow } from '@/components/actions/ToolRow';
import { FormBanner } from '@/components/forms/FormBanner';
import { PlusIcon, UserIcon } from '@/components/icons';
import { AppScreen } from '@/components/layout/AppScreen';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { Reveal } from '@/components/motion/Reveal';
import { WalletSkeleton } from '@/components/motion/Skeleton';
import { Rule } from '@/components/surfaces/Rule';
import { Surface } from '@/components/surfaces/Surface';
import { useTheme } from '@/providers/ThemeProvider';
import { stagger } from '@/theme/motion';

import { WalletStack } from '../components/WalletStack';
import { useMyCards } from '../hooks/useNest';

const TOOLS = [
  { title: 'Wallet audit', route: '/wallet-audit' },
  { title: 'Card finder', route: '/card-finder' },
  { title: 'CIBIL Protector', route: '/credit-health' },
  { title: 'Points bank', route: '/points-bank' },
];

export function CardNestScreen() {
  const theme = useTheme();
  const router = useRouter();

  const nest = useMyCards();
  const [selectedId, setSelectedId] = useState(null);

  const cards = nest.data?.cards ?? [];
  const empty = nest.isSuccess && cards.length === 0;

  // The selection survives a removal gracefully: if the chosen card is gone, fall back to the first.
  const activeId = cards.some((card) => card.userCardId === selectedId)
    ? selectedId
    : cards[0]?.userCardId;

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
        title="Cards"
        trailing={
          <>
            <IconButton accessibilityLabel="Account" icon={UserIcon} onPress={() => router.push('/profile')} />
            <IconButton accessibilityLabel="Add a card" icon={PlusIcon} onPress={() => router.push('/add-card')} />
          </>
        }
      />

      {nest.error ? <FormBanner message={nest.error.message} /> : null}
      {nest.isPending ? <WalletSkeleton /> : null}

      {empty ? (
        <Reveal delay={stagger(2)}>
          <PrimaryButton label="Add a card" icon={PlusIcon} onPress={() => router.push('/add-card')} />
        </Reveal>
      ) : null}

      {cards.length ? (
        <>
          <Reveal delay={stagger(2)}>
            <WalletStack
              cards={cards}
              selectedId={activeId}
              onSelect={(card) => setSelectedId(card.userCardId)}
              onOpen={(card) =>
                router.push({ pathname: '/card-lab-card', params: { userCardId: card.userCardId } })
              }
            />
          </Reveal>

          <Reveal delay={stagger(3)}>
            <View style={styles.tools}>
              <Surface padded={false}>
                {TOOLS.map((tool, index) => (
                  <View key={tool.route}>
                    {index > 0 ? <Rule inset={theme.spacing.lg} /> : null}
                    <ToolRow title={tool.title} onPress={() => router.push(tool.route)} />
                  </View>
                ))}
              </Surface>
            </View>
          </Reveal>
        </>
      ) : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  tools: {
    width: '100%',
  },
});
