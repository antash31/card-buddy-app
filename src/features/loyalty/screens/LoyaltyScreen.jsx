// #genai: Your memberships — the hotel and airline ranks you hold, and what they can get you.
//
// Reached from Points. What you can claim comes first, because that is the point of the screen; your
// ranks sit underneath, each with how far the next one is. The sources are said once, at the bottom.
import { useRouter } from 'expo-router';
import { Fragment } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { IconButton } from '@/components/actions/IconButton';
import { PrimaryButton } from '@/components/actions/PrimaryButton';
import { SecondaryButton } from '@/components/actions/SecondaryButton';
import { FormBanner } from '@/components/forms/FormBanner';
import { ArrowLeftIcon } from '@/components/icons';
import { AppScreen } from '@/components/layout/AppScreen';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { SectionLabel } from '@/components/layout/SectionLabel';
import { ScreenSkeleton } from '@/components/motion/Skeleton';
import { Rule } from '@/components/surfaces/Rule';
import { Surface } from '@/components/surfaces/Surface';
import { useTheme } from '@/providers/ThemeProvider';

import { MembershipRow } from '../components/MembershipRow';
import { OpportunityCard } from '../components/OpportunityCard';
import { useLoyalty } from '../hooks/useLoyalty';
import { emptyText, FOOTNOTE, noOffersText } from '../lib/loyaltyCopy';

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

export function LoyaltyScreen() {
  const theme = useTheme();
  const router = useRouter();
  const loyalty = useLoyalty();

  if (loyalty.isPending || (loyalty.error && !loyalty.data)) {
    return (
      <AppScreen>
        <BackButton />
        {loyalty.error ? (
          <>
            <FormBanner message={loyalty.error.message} />
            <SecondaryButton label="Try again" onPress={loyalty.refetch} />
          </>
        ) : (
          <ScreenSkeleton />
        )}
      </AppScreen>
    );
  }

  const { memberships, opportunities, programs } = loyalty.data;
  const canAdd = programs.some((program) => !program.held);
  const add = () => router.push('/loyalty-edit');

  if (memberships.length === 0) {
    return (
      <AppScreen>
        <BackButton />
        <ScreenHeader title="Your memberships" />
        <Text style={[theme.textStyles.body, { color: theme.colors.textMuted }]}>{emptyText()}</Text>
        <PrimaryButton label="Add a membership" onPress={add} />
      </AppScreen>
    );
  }

  return (
    <AppScreen>
      <BackButton />
      <ScreenHeader title="Your memberships" />

      {loyalty.error ? <FormBanner message={loyalty.error.message} /> : null}

      <View style={{ gap: theme.spacing.md }}>
        <SectionLabel label="You can get" count={opportunities.length || undefined} />
        {opportunities.length > 0 ? (
          opportunities.map((opportunity, index) => <OpportunityCard key={opportunity.offerId} opportunity={opportunity} index={index} />)
        ) : (
          <Text style={[theme.textStyles.body, { color: theme.colors.textMuted }]}>{noOffersText()}</Text>
        )}
      </View>

      <View style={{ gap: theme.spacing.md }}>
        <SectionLabel label="Your ranks" count={memberships.length} />
        <Surface padded={false}>
          {memberships.map((membership, index) => (
            <Fragment key={membership.programId}>
              {index > 0 ? <Rule /> : null}
              <MembershipRow
                membership={membership}
                onPress={() => router.push({ pathname: '/loyalty-edit', params: { programId: membership.programId } })}
              />
            </Fragment>
          ))}
        </Surface>
        {canAdd ? <SecondaryButton label="Add a membership" onPress={add} /> : null}
      </View>

      <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>{FOOTNOTE}</Text>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  back: { alignSelf: 'flex-start' },
});
