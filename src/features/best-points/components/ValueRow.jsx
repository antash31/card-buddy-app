// #genai: One option in a list: a name on the left, rupees on the right, one quiet line beneath.
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/providers/ThemeProvider';

export function ValueRow({ row }) {
  const theme = useTheme();

  return (
    <View style={{ gap: 2 }}>
      <View style={styles.line}>
        <Text style={[theme.textStyles.bodyStrong, styles.title, { color: theme.colors.text }]} numberOfLines={2}>
          {row.title}
        </Text>
        <Text style={[theme.textStyles.bodyStrong, { color: row.muted ? theme.colors.textMuted : theme.colors.text }]}>
          {row.value}
        </Text>
      </View>
      <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>
        {row.via ? `${row.via} · ` : ''}
        {row.detail}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 },
  title: { flexShrink: 1 },
});
