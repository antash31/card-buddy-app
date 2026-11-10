// #genai: Best use of points — for each card, the one place its points are worth the most.
//
// Reached from Points. One answer per card, in rupees, against what the points fetch as cash. Cards we
// know nothing about collapse into one line at the end. The sources are said once, at the bottom.
// Routes through a hotel are weighed by the API and only appear when they win. Every figure comes from the API.
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { IconButton } from '@/components/actions/IconButton';
import { PrimaryButton } from '@/components/actions/PrimaryButton';
import { SecondaryButton } from '@/components/actions/SecondaryButton';
import { FormBanner } from '@/components/forms/FormBanner';
import { ArrowLeftIcon, ArrowRightIcon } from '@/components/icons';
import { AppScreen } from '@/components/layout/AppScreen';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { ScreenSkeleton } from '@/components/motion/Skeleton';
import { useTheme } from '@/providers/ThemeProvider';

import { BestPointsCard } from '../components/BestPointsCard';
import { useBestPoints } from '../hooks/useBestPoints';
import { noDataLine, sourcesNote } from '../lib/bestPointsCopy';

function BackButton() {
  const router = useRouter();
  return (
    <IconButton
      accessibilityLabel="Back to Points"
      icon={ArrowLeftIcon}
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/points-bank'))}
      style={styles.back}
    />
  );
}

export function BestPointsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const result = useBestPoints();

  if (result.isPending || (result.error && !result.data)) {
    return (
      <AppScreen>
        <BackButton />
        {result.error ? (
          <>
            <FormBanner message={result.error.message} />
            <SecondaryButton label="Try again" onPress={result.refetch} />
          </>
        ) : (
          <ScreenSkeleton />
        )}
      </AppScreen>
    );
  }

  const { cards, sources } = result.data;
  const answered = cards.filter((card) => card.status === 'ok');
  const unknown = cards.filter((card) => card.status !== 'ok');
  const missing = noDataLine(unknown);

  return (
    <AppScreen>
      <BackButton />
      <ScreenHeader title="Best use of your points" />

      {result.error ? <FormBanner message={result.error.message} /> : null}

      {cards.length === 0 ? (
        <PrimaryButton label="Find your first card" trailingIcon={ArrowRightIcon} onPress={() => router.replace('/add-card')} />
      ) : null}

      <View style={{ gap: theme.spacing.md }}>
        {answered.map((card, index) => (
          <BestPointsCard key={card.userCardId} card={card} index={index} />
        ))}
      </View>

      {missing ? <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>{missing}</Text> : null}

      <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>{sourcesNote(sources)}</Text>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  back: { alignSelf: 'flex-start' },
});
