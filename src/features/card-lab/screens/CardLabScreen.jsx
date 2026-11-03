// #genai: Card Lab — a tab. Every card in the nest, each with its price and how many free things it gives.
//
// One list, one line per card. Tapping a card opens its page. Nothing here is computed: the API
// sends each card's rules and the copy file turns the counts into words.
import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { PrimaryButton } from '@/components/actions/PrimaryButton';
import { SecondaryButton } from '@/components/actions/SecondaryButton';
import { FormBanner } from '@/components/forms/FormBanner';
import { ArrowRightIcon } from '@/components/icons';
import { AppScreen } from '@/components/layout/AppScreen';
import { ScreenSkeleton } from '@/components/motion/Skeleton';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { Reveal } from '@/components/motion/Reveal';
import { Rule } from '@/components/surfaces/Rule';
import { Surface } from '@/components/surfaces/Surface';
import { useTheme } from '@/providers/ThemeProvider';

import { LAB_ROW_THUMB, LabCardRow } from '../components/LabCardRow';
import { useCardLab } from '../hooks/useCardLab';
import { SOURCE_NOTE } from '../lib/cardLabCopy';

const HEADER = {
  eyebrow: 'Card Lab',
  title: 'What your cards give you',
};

export function CardLabScreen() {
  const theme = useTheme();
  const router = useRouter();
  const lab = useCardLab();

  if (lab.isPending || (lab.error && !lab.data)) {
    return (
      <AppScreen>
        {lab.error ? (
          <>
            <FormBanner message={lab.error.message} />
            <SecondaryButton label="Try again" onPress={lab.refetch} />
          </>
        ) : (
          <ScreenSkeleton variant="list" />
        )}
      </AppScreen>
    );
  }

  const { cards } = lab.data;

  if (cards.length === 0) {
    return (
      <AppScreen>
        <ScreenHeader {...HEADER} description="Add a card first. Then you can see what it costs and what it gives you." />
        <PrimaryButton label="Add a card" trailingIcon={ArrowRightIcon} onPress={() => router.replace('/add-card')} />
      </AppScreen>
    );
  }

  return (
    <AppScreen>
      <ScreenHeader {...HEADER} description="See what each card costs, and what it gives you for free. Tap a card to see it all." />

      {lab.error ? <FormBanner message={lab.error.message} /> : null}

      <Reveal>
        <Surface padded={false}>
          {cards.map((card, index) => (
            <View key={card.userCardId}>
              {index > 0 ? <Rule inset={theme.spacing.lg + LAB_ROW_THUMB + theme.spacing.md} /> : null}
              <LabCardRow card={card} onPress={() => router.push({ pathname: '/card-lab-card', params: { userCardId: card.userCardId } })} />
            </View>
          ))}
        </Surface>
      </Reveal>

      <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>{SOURCE_NOTE}</Text>
    </AppScreen>
  );
}
