// #genai: The Transactions tab — the card's most recent tracked transactions, newest first.
//
// The list comes from transaction tracking (bank text messages, email, pasted alerts). With nothing
// tracked yet it says so and points at setting tracking up, rather than showing an empty box.
import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { SecondaryButton } from '@/components/actions/SecondaryButton';
import { FormBanner } from '@/components/forms/FormBanner';
import { SectionLabel } from '@/components/layout/SectionLabel';
import { Skeleton } from '@/components/motion/Skeleton';
import { Rule } from '@/components/surfaces/Rule';
import { Surface } from '@/components/surfaces/Surface';
import { useTheme } from '@/providers/ThemeProvider';

import { useCardTransactions } from '../hooks/useCardLab';
import { TRANSACTIONS_EMPTY, TRANSACTIONS_HELP } from '../lib/rewardsCopy';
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
        <Surface contentStyle={{ gap: theme.spacing.sm }}>
          <Text style={[theme.textStyles.bodyStrong, { color: theme.colors.text }]}>{TRANSACTIONS_EMPTY}</Text>
          <Text style={[theme.textStyles.body, { color: theme.colors.textMuted }]}>{TRANSACTIONS_HELP}</Text>
        </Surface>
        <SecondaryButton label="Turn on tracking" onPress={() => router.push('/tracking')} />
      </View>
    );
  }

  return (
    <View style={{ gap: theme.spacing.md }}>
      <SectionLabel label="Latest buys" count={events.length} />
      <Surface contentStyle={{ gap: theme.spacing.lg }}>
        {events.map((event, index) => {
          const credit = event.direction === 'credit';
          const detail = transactionDetail(event);
          return (
            <View key={event.eventId} style={{ gap: theme.spacing.lg }}>
              {index > 0 ? <Rule /> : null}
              <View
                accessible
                accessibilityLabel={`${transactionTitle(event)}, ${transactionAmount(event)}, ${transactionDate(event.occurredAt)}`}
                style={{ gap: theme.spacing.xs }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: theme.spacing.md }}>
                  <Text style={[theme.textStyles.bodyStrong, { color: theme.colors.text, flex: 1 }]}>{transactionTitle(event)}</Text>
                  <Text style={[theme.textStyles.bodyStrong, { color: credit ? theme.colors.success : theme.colors.text }]}>
                    {transactionAmount(event)}
                  </Text>
                </View>
                <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>{transactionDate(event.occurredAt)}</Text>
                {detail ? <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>{detail}</Text> : null}
              </View>
            </View>
          );
        })}
      </Surface>
      <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>
        Showing the 10 latest. Buys that could not be matched to a card wait to be checked.
      </Text>
      <SecondaryButton label="Check waiting buys" onPress={() => router.push('/transaction-review')} />
    </View>
  );
}
