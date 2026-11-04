// #genai: A word explained in place — "Voucher. A voucher is a gift code…". Small print under the first
// thing on the page that uses the word.
import { Text } from 'react-native';

import { useTheme } from '@/providers/ThemeProvider';

export function TermNote({ word, text }) {
  const theme = useTheme();

  return (
    <Text accessibilityLabel={`${word}. ${text}`} style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>
      <Text style={[theme.textStyles.caption, { color: theme.colors.text }]}>{`${word}. `}</Text>
      {text}
    </Text>
  );
}
