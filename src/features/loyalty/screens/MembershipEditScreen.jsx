// #genai: Add or change one membership: pick the program, pick your rank, optionally say how far into
// the year you are. With `?programId=` it edits that program; without, it starts by picking one.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Fragment, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Chip } from '@/components/actions/Chip';
import { IconButton } from '@/components/actions/IconButton';
import { PrimaryButton } from '@/components/actions/PrimaryButton';
import { SecondaryButton } from '@/components/actions/SecondaryButton';
import { TextLink } from '@/components/actions/TextLink';
import { ToolRow } from '@/components/actions/ToolRow';
import { FormBanner } from '@/components/forms/FormBanner';
import { TextField } from '@/components/forms/TextField';
import { ArrowLeftIcon } from '@/components/icons';
import { AppScreen } from '@/components/layout/AppScreen';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { SectionLabel } from '@/components/layout/SectionLabel';
import { ScreenSkeleton } from '@/components/motion/Skeleton';
import { Rule } from '@/components/surfaces/Rule';
import { Surface } from '@/components/surfaces/Surface';
import { useTheme } from '@/providers/ThemeProvider';

import { useLoyalty, useRemoveMembership, useSaveMembership } from '../hooks/useLoyalty';
import { groupPrograms, parseProgress, progressLabel } from '../lib/loyaltyCopy';

function BackButton() {
  const router = useRouter();
  return (
    <IconButton
      accessibilityLabel="Back"
      icon={ArrowLeftIcon}
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/loyalty'))}
      style={styles.back}
    />
  );
}

function ProgramPicker({ programs, onPick }) {
  const theme = useTheme();
  return (
    <>
      <ScreenHeader title="Which program?" />
      {groupPrograms(programs).map((group) => (
        <View key={group.kind} style={{ gap: theme.spacing.md }}>
          <SectionLabel label={group.label} />
          <Surface padded={false}>
            {group.items.map((program, index) => (
              <Fragment key={program.programId}>
                {index > 0 ? <Rule /> : null}
                <ToolRow title={program.name} onPress={() => onPick(program.programId)} />
              </Fragment>
            ))}
          </Surface>
        </View>
      ))}
    </>
  );
}

export function MembershipEditScreen() {
  const theme = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams();
  const loyalty = useLoyalty();
  const save = useSaveMembership();
  const remove = useRemoveMembership();

  const [programId, setProgramId] = useState(typeof params.programId === 'string' ? params.programId : null);
  const [tierId, setTierId] = useState(null);
  const [progressText, setProgressText] = useState('');
  const [fieldError, setFieldError] = useState(null);

  const data = loyalty.data;
  const program = data?.programs.find((candidate) => candidate.programId === programId) ?? null;
  const existing = data?.memberships.find((membership) => membership.programId === programId) ?? null;

  // Start from what is saved when editing.
  useEffect(() => {
    if (!existing) return;
    setTierId(existing.tier.tierId);
    setProgressText(existing.progress === null ? '' : String(existing.progress));
  }, [existing?.programId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loyalty.isPending || (loyalty.error && !data)) {
    return (
      <AppScreen>
        <BackButton />
        {loyalty.error ? <FormBanner message={loyalty.error.message} /> : <ScreenSkeleton />}
      </AppScreen>
    );
  }

  if (!program) {
    return (
      <AppScreen>
        <BackButton />
        <ProgramPicker programs={data.programs.filter((candidate) => !candidate.held)} onPick={setProgramId} />
      </AppScreen>
    );
  }

  const label = progressLabel(program);
  const busy = save.isPending || remove.isPending;

  const submit = () => {
    if (!tierId) {
      setFieldError('Choose your rank.');
      return;
    }
    const parsed = label ? parseProgress(progressText) : { value: null };
    if (parsed.error) {
      setFieldError(parsed.error);
      return;
    }
    save.mutate({ programId: program.programId, tierId, progress: parsed.value }, { onSuccess: () => router.back() });
  };

  return (
    <AppScreen>
      <BackButton />
      <ScreenHeader title={program.name} />

      <View style={{ gap: theme.spacing.md }}>
        <SectionLabel label="Your rank" />
        <View style={styles.chips}>
          {program.tiers.map((tier) => (
            <Chip
              key={tier.tierId}
              label={tier.name}
              selected={tierId === tier.tierId}
              onPress={() => {
                setTierId(tier.tierId);
                setFieldError(null);
              }}
            />
          ))}
        </View>
      </View>

      {label ? (
        <TextField
          label={label}
          value={progressText}
          onChangeText={(next) => {
            setProgressText(next);
            if (fieldError) setFieldError(null);
          }}
          keyboardType="number-pad"
          helperText="Optional. We use it to say how far your next rank is."
        />
      ) : null}

      {fieldError ? <FormBanner message={fieldError} /> : null}
      {save.error ? <FormBanner message={save.error.message} /> : null}
      {remove.error ? <FormBanner message={remove.error.message} /> : null}

      <PrimaryButton label="Save" loading={save.isPending} disabled={busy} onPress={submit} />
      {existing ? (
        <TextLink
          label="Remove this membership"
          onPress={() => remove.mutate(program.programId, { onSuccess: () => router.back() })}
          align="start"
        />
      ) : (
        <SecondaryButton label="Choose another program" onPress={() => setProgramId(null)} />
      )}
      {existing ? (
        <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>
          Removing it only takes it off Card Buddy. Your account with {program.name} is not touched.
        </Text>
      ) : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  back: { alignSelf: 'flex-start' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
