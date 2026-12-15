// #genai: "Use this card for" — Wallet Categorisation folded into the Audit results.
//
// One row per kind of spend the member entered, biggest first: the card to reach for (with its rate on a
// typical purchase) and, when a cap splits the spend, the card that takes over. A category no card earns on
// says so instead of naming a card. The full many-to-many map stays in the API; this is the counter view.
import { Fragment } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Rule } from '@/components/surfaces/Rule';
import { Surface } from '@/components/surfaces/Surface';
import { useTheme } from '@/providers/ThemeProvider';

import { cardText, footnote, NONE_TEXT, spendText, thenText, usageRows } from '../lib/categoryCopy';

function UsageRow({ row }) {
  const theme = useTheme();
  const then = thenText(row);

  return (
    <View style={styles.row} accessible accessibilityLabel={`${row.label}: ${row.main ? cardText(row.main) : NONE_TEXT}${then ? `. ${then}` : ''}`}>
      <View style={styles.head}>
        <Text style={[theme.textStyles.bodyStrong, styles.label, { color: theme.colors.text }]} numberOfLines={1}>
          {row.label}
        </Text>
        <Text style={[theme.textStyles.label, { color: theme.colors.textMuted }]}>{spendText(row.monthly)}</Text>
      </View>
      {row.main ? (
        <Text style={[theme.textStyles.body, { color: theme.colors.primary }]}>{cardText(row.main)}</Text>
      ) : (
        <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>{NONE_TEXT}</Text>
      )}
      {then ? <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>{then}</Text> : null}
    </View>
  );
}

export function CategoryUsage({ report }) {
  const theme = useTheme();
  const rows = usageRows(report);
  if (!rows.length) return null;

  return (
    <View style={{ gap: theme.spacing.md }}>
      <Surface padded={false}>
        {rows.map((row, index) => (
          <Fragment key={row.id}>
            {index > 0 ? <Rule /> : null}
            <UsageRow row={row} />
          </Fragment>
        ))}
      </Surface>
      <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>{footnote(report.referenceAmount)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: 20, paddingVertical: 14, gap: 2 },
  head: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 },
  label: { flexShrink: 1 },
});
