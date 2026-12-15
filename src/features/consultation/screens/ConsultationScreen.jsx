// #genai: Talk to an expert — your 1:1 requests and where each stands.
//
// Reached from the account. Open requests come first, soonest first; a confirmed one shows its time (India
// time) and the meeting link. Closed ones sit underneath, muted. Booking is a separate screen. No payment.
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

import { ConsultationCard } from '../components/ConsultationCard';
import { useCancelConsultation, useConsultations } from '../hooks/useConsultations';
import { EMPTY_TEXT, INTRO, limitText, statusLine, topicLabel } from '../lib/consultCopy';

function BackButton() {
  const router = useRouter();
  return (
    <IconButton
      accessibilityLabel="Back"
      icon={ArrowLeftIcon}
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      style={styles.back}
    />
  );
}

export function ConsultationScreen() {
  const theme = useTheme();
  const router = useRouter();
  const consultations = useConsultations();
  const cancel = useCancelConsultation();

  if (consultations.isPending || (consultations.error && !consultations.data)) {
    return (
      <AppScreen>
        <BackButton />
        {consultations.error ? (
          <>
            <FormBanner message={consultations.error.message} />
            <SecondaryButton label="Try again" onPress={consultations.refetch} />
          </>
        ) : (
          <ScreenSkeleton />
        )}
      </AppScreen>
    );
  }

  const { open, past, canRequest, maxOpen, options } = consultations.data;
  const cancellingId = cancel.isPending ? cancel.variables : null;

  return (
    <AppScreen>
      <BackButton />
      <ScreenHeader title="Talk to an expert" />
      <Text style={[theme.textStyles.body, { color: theme.colors.textMuted }]}>{INTRO}</Text>

      {consultations.error ? <FormBanner message={consultations.error.message} /> : null}
      {cancel.error ? <FormBanner message={cancel.error.message} /> : null}

      {canRequest ? (
        <PrimaryButton label="Book a call" onPress={() => router.push('/consultation-new')} />
      ) : (
        <Text style={[theme.textStyles.body, { color: theme.colors.textMuted }]}>{limitText(maxOpen)}</Text>
      )}

      <View style={{ gap: theme.spacing.md }}>
        <SectionLabel label="Open" count={open.length || undefined} />
        {open.length ? (
          open.map((item) => (
            <ConsultationCard
              key={item.consultationId}
              item={item}
              slots={options.slots}
              cancelling={cancellingId === item.consultationId}
              onCancel={(id) => cancel.mutate(id)}
            />
          ))
        ) : (
          <Text style={[theme.textStyles.body, { color: theme.colors.textMuted }]}>{EMPTY_TEXT}</Text>
        )}
      </View>

      {past.length ? (
        <View style={{ gap: theme.spacing.md }}>
          <SectionLabel label="Earlier" />
          <Surface padded={false}>
            {past.map((item, index) => (
              <Fragment key={item.consultationId}>
                {index > 0 ? <Rule /> : null}
                <View style={styles.pastRow}>
                  <Text style={[theme.textStyles.bodyStrong, { color: theme.colors.text }]}>{topicLabel(item.topic)}</Text>
                  <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>{statusLine(item)}</Text>
                </View>
              </Fragment>
            ))}
          </Surface>
        </View>
      ) : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  back: { alignSelf: 'flex-start' },
  pastRow: { paddingHorizontal: 20, paddingVertical: 14, gap: 2 },
});
