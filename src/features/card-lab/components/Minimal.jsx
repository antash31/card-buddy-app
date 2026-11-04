// #genai: The few parts the whole card page is built from: a small label, one big line, and plain rows
// with a hairline between them. No boxes inside the page — space and thin lines do the separating.
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/providers/ThemeProvider';

/** A section: a small muted label, then its content. */
export function Block({ label, children }) {
  const theme = useTheme();

  return (
    <View style={{ gap: theme.spacing.sm }}>
      {label ? <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>{label}</Text> : null}
      {children}
    </View>
  );
}

/** The one line a block is about: "2 points per Rs.100" with "on everything" beside it. */
export function Headline({ main, tail, accessibilityLabel }) {
  const theme = useTheme();

  return (
    <Text accessibilityLabel={accessibilityLabel ?? (tail ? `${main} ${tail}` : main)} style={[theme.textStyles.title, { color: theme.colors.text }]}>
      {main}
      {tail ? <Text style={[theme.textStyles.body, { color: theme.colors.textMuted }]}>{` ${tail}`}</Text> : null}
    </Text>
  );
}

/** A row: what it is on the left (with small print under it), its figure on the right. */
export function Row({ title, sub = [], value, valueSub, accent = false, valueColor }) {
  const theme = useTheme();
  const subs = Array.isArray(sub) ? sub : [sub];

  return (
    <View
      accessible
      accessibilityLabel={[title, ...subs, value, valueSub].filter(Boolean).join('. ')}
      style={[styles.row, { borderTopColor: theme.colors.border, paddingVertical: theme.spacing.md + 2, gap: theme.spacing.lg }]}
    >
      <View style={styles.left}>
        <Text style={[theme.textStyles.body, { color: theme.colors.text }]}>{title}</Text>
        {subs.filter(Boolean).map((line, index) => (
          <Text key={`${index}:${line}`} style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>
            {line}
          </Text>
        ))}
      </View>
      {value ? (
        <View style={styles.right}>
          <Text style={[theme.textStyles.bodyStrong, { color: valueColor ?? (accent ? theme.colors.primary : theme.colors.text) }]}>{value}</Text>
          {valueSub ? <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>{valueSub}</Text> : null}
        </View>
      ) : null}
    </View>
  );
}

/** A quiet line of small print. */
export function Note({ children }) {
  const theme = useTheme();

  return <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>{children}</Text>;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  left: {
    flex: 1,
    gap: 2,
  },
  right: {
    alignItems: 'flex-end',
    gap: 2,
    maxWidth: '45%',
  },
});
