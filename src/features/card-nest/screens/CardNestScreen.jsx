// #genai: Home. Your cards in a row you swipe through. The four tools are the navigation bar.
//
// Tapping the centre card opens it; that page is where a card is read and where it is removed. The
// header holds the two other places to go: the account, and adding a card.
import { useRouter } from 'expo-router';
import { RefreshControl, StyleSheet } from 'react-native';

import { IconButton } from '@/components/actions/IconButton';
import { PrimaryButton } from '@/components/actions/PrimaryButton';
import { FormBanner } from '@/components/forms/FormBanner';
import { PlusIcon, UserIcon } from '@/components/icons';
import { AppScreen } from '@/components/layout/AppScreen';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { Reveal } from '@/components/motion/Reveal';
import { WalletSkeleton } from '@/components/motion/Skeleton';
import { useTheme } from '@/providers/ThemeProvider';
import { stagger } from '@/theme/motion';

import { WalletStack } from '../components/WalletStack';
import { useMyCards } from '../hooks/useNest';

export function CardNestScreen() {
  const theme = useTheme();
  const router = useRouter();

  const nest = useMyCards();

  const cards = nest.data?.cards ?? [];
  const empty = nest.isSuccess && cards.length === 0;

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
        <Reveal delay={stagger(2)} style={styles.stage}>
          <WalletStack
            cards={cards}
            onOpen={(card) =>
              router.push({ pathname: '/card-lab-card', params: { userCardId: card.userCardId } })
            }
          />
        </Reveal>
      ) : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  // The row sits in the middle of the space under the title.
  stage: {
    flex: 1,
    justifyContent: 'center',
  },
});
