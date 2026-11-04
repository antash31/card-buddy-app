// #genai: Match a card to its bank alerts. Only the last four digits are needed; the screen holds
// nothing else, because the card's page already shows its transactions.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { IconButton } from '@/components/actions/IconButton';
import { PrimaryButton } from '@/components/actions/PrimaryButton';
import { FormBanner } from '@/components/forms/FormBanner';
import { TextField } from '@/components/forms/TextField';
import { ArrowLeftIcon } from '@/components/icons';
import { AppScreen } from '@/components/layout/AppScreen';
import { ScreenHeader } from '@/components/layout/ScreenHeader';

import { trackingApi, useTrackingMutation, useTrackingQuery } from './api';

export default function CardDetailsScreen() {
  const { userCardId } = useLocalSearchParams();
  const router = useRouter();
  const query = useTrackingQuery(['card', userCardId], () => trackingApi.recent(userCardId), typeof userCardId === 'string');
  const [suffix, setSuffix] = useState('');
  const [saved, setSaved] = useState(false);
  const save = useTrackingMutation(() => trackingApi.suffix(userCardId, suffix));
  return <AppScreen>
    <IconButton accessibilityLabel="Back" icon={ArrowLeftIcon} onPress={() => router.back()} style={{ alignSelf: 'flex-start' }} />
    <ScreenHeader title="Last four digits" />
    <TextField label={query.data?.cardLast4 ? `Saved: •••• ${query.data.cardLast4}` : 'Last four digits'} value={suffix} onChangeText={(v) => { setSuffix(v.replace(/\D/g, '').slice(0, 4)); setSaved(false); }} keyboardType="number-pad" maxLength={4} autoComplete="off" />
    <PrimaryButton label="Save" disabled={!/^\d{4}$/.test(suffix)} loading={save.isPending} onPress={() => save.mutate(undefined, { onSuccess: () => { setSaved(true); setSuffix(''); } })} />
    {saved ? <FormBanner tone="success" message="Saved." /> : null}
    {save.error ? <FormBanner message={save.error.message} /> : null}
  </AppScreen>;
}
