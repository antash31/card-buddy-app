// #genai: Book a call — what about, which day, what time of day, and an optional note.
//
// The days and time windows come from the API (the next two weeks, India time), so the app never offers a
// day the server would refuse. One question per block; nothing is preselected except nothing.
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Chip } from '@/components/actions/Chip';
import { IconButton } from '@/components/actions/IconButton';
import { PrimaryButton } from '@/components/actions/PrimaryButton';
import { FormBanner } from '@/components/forms/FormBanner';
import { TextField } from '@/components/forms/TextField';
import { ArrowLeftIcon } from '@/components/icons';
import { AppScreen } from '@/components/layout/AppScreen';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { SectionLabel } from '@/components/layout/SectionLabel';
import { ScreenSkeleton } from '@/components/motion/Skeleton';
import { useTheme } from '@/providers/ThemeProvider';
import { useAuthStore } from '@/store/authStore';

import { useConsultations, useRequestConsultation } from '../hooks/useConsultations';
import { contactLine, dayLabel, limitText, NOTE_LIMIT, slotHours, slotName, topicLabel } from '../lib/consultCopy';

function BackButton() {
  const router = useRouter();
  return (
    <IconButton
      accessibilityLabel="Back"
      icon={ArrowLeftIcon}
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/consultation'))}
      style={styles.back}
    />
  );
}

/** The first missing answer, as the sentence to show; null when the form is complete. */
export function missingAnswer({ topic, day, slot, note }) {
  if (!topic) return 'Choose what you want to talk about.';
  if (!day) return 'Choose a day.';
  if (!slot) return 'Choose a time of day.';
  if (note.trim().length > NOTE_LIMIT) return `Keep the note under ${NOTE_LIMIT} characters.`;
  return null;
}

export function ConsultationRequestScreen() {
  const theme = useTheme();
  const router = useRouter();
  const consultations = useConsultations();
  const submitRequest = useRequestConsultation();
  const mobile = useAuthStore((state) => state.profile?.mobileNumber ?? null);

  const [topic, setTopic] = useState(null);
  const [day, setDay] = useState(null);
  const [slot, setSlot] = useState(null);
  const [note, setNote] = useState('');
  const [fieldError, setFieldError] = useState(null);

  if (consultations.isPending || (consultations.error && !consultations.data)) {
    return (
      <AppScreen>
        <BackButton />
        {consultations.error ? <FormBanner message={consultations.error.message} /> : <ScreenSkeleton />}
      </AppScreen>
    );
  }

  const { options, canRequest, maxOpen } = consultations.data;

  if (!canRequest) {
    return (
      <AppScreen>
        <BackButton />
        <ScreenHeader title="Book a call" />
        <Text style={[theme.textStyles.body, { color: theme.colors.textMuted }]}>{limitText(maxOpen)}</Text>
      </AppScreen>
    );
  }

  const pick = (setter) => (value) => {
    setter(value);
    setFieldError(null);
  };

  const submit = () => {
    const missing = missingAnswer({ topic, day, slot, note });
    if (missing) {
      setFieldError(missing);
      return;
    }
    submitRequest.mutate(
      { topic, preferredDate: day, preferredSlot: slot, note: note.trim() || null },
      { onSuccess: () => router.back() },
    );
  };

  return (
    <AppScreen>
      <BackButton />
      <ScreenHeader title="Book a call" />

      <View style={{ gap: theme.spacing.md }}>
        <SectionLabel label="What about" />
        <View style={styles.chips}>
          {options.topics.map((code) => (
            <Chip key={code} label={topicLabel(code)} selected={topic === code} onPress={() => pick(setTopic)(code)} />
          ))}
        </View>
      </View>

      <View style={{ gap: theme.spacing.md }}>
        <SectionLabel label="Which day" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
          {options.days.map((iso) => (
            <Chip key={iso} label={dayLabel(iso)} selected={day === iso} onPress={() => pick(setDay)(iso)} />
          ))}
        </ScrollView>
      </View>

      <View style={{ gap: theme.spacing.md }}>
        <SectionLabel label="What time · India time" />
        <View style={styles.chips}>
          {options.slots.map((entry) => (
            <Chip
              key={entry.slot}
              label={`${slotName(entry.slot)} · ${slotHours(entry)}`}
              selected={slot === entry.slot}
              onPress={() => pick(setSlot)(entry.slot)}
            />
          ))}
        </View>
      </View>

      <TextField
        label="Anything we should know"
        value={note}
        onChangeText={(next) => {
          setNote(next);
          if (fieldError) setFieldError(null);
        }}
        multiline
        maxLength={NOTE_LIMIT}
        helperText="Optional. The cards you are weighing, a trip you are planning, a question."
      />

      <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>{contactLine(mobile)}</Text>

      {fieldError ? <FormBanner message={fieldError} /> : null}
      {submitRequest.error ? <FormBanner message={submitRequest.error.message} /> : null}

      <PrimaryButton label="Send request" loading={submitRequest.isPending} disabled={submitRequest.isPending} onPress={submit} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  back: { alignSelf: 'flex-start' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  row: { gap: 8, paddingRight: 8 },
});
