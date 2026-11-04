// #genai: The Transactions tab — the card's most recent tracked transactions, newest first.
//
// The list comes from transaction tracking (bank text messages, email, pasted alerts). With nothing
// tracked yet it says so and points at setting tracking up, rather than showing an empty box.
import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { SecondaryButton } from '@/components/actions/SecondaryButton';
import { FormBanner } from '@/components/forms/FormBanner';
import { Skeleton } from '@/components/motion/Skeleton';
import { Surface } from '@/components/surfaces/Surface';
import { useTheme } from '@/providers/ThemeProvider';

import { useCardTransactions } from '../hooks/useCardLab';
import { Row } from './Minimal';
import { TRANSACTIONS_EMPTY } from '../lib/rewardsCopy';
import { transactionAmount, transactionDate, transactionDetail, transactionTitle } from '../lib/transactionsCopy';

export function TransactionsPanel({ userCardId }) {
  const theme = useTheme();
  const router = useRouter();
  const query = useCardTransactions(userCardId);

  if (query.isPending) {
    return (
      <Surface contentStyle={{ gap: theme.spacing.lg }}>
        {[0, 1, 2].map((id) => (
          <Skeleton key={id} height={44} radius={theme.radius.sm} />
        ))}
      </Surface>
    );
  }

  if (query.error && !query.data) {
    return (
      <View style={{ gap: theme.spacing.md }}>
        <FormBanner message={query.error.message} />
        <SecondaryButton label="Try again" onPress={query.refetch} />
      </View>
    );
  }

  const events = query.data?.events ?? [];

  if (events.length === 0) {
    return (
      <View style={{ gap: theme.spacing.md }}>
        <Text style={[theme.textStyles.body, { color: theme.colors.textMuted }]}>{TRANSACTIONS_EMPTY}</Text>
        <SecondaryButton label="Turn on tracking" onPress={() => router.push('/tracking')} />
        <SecondaryButton label="Match card digits" onPress={() => router.push({ pathname: '/card-details', params: { userCardId } })} />
      </View>
    );
  }

  return (
    <View style={{ gap: theme.spacing.md }}>
      <View>
        {events.map((event) => (
          <Row
            key={event.eventId}
            title={transactionTitle(event)}
            sub={[transactionDate(event.occurredAt), transactionDetail(event)]}
            value={transactionAmount(event)}
            valueColor={event.direction === 'credit' ? theme.colors.success : undefined}
          />
        ))}
      </View>
      <SecondaryButton label="Match card digits" onPress={() => router.push({ pathname: '/card-details', params: { userCardId } })} />
    </View>
  );
}
