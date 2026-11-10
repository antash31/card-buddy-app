// #genai: One membership in the list: the program, the rank, and how far the next rank is. Tap to change it.
import { StyleSheet, Text, View } from 'react-native';

import { ChevronRightIcon } from '@/components/icons';
import { PressableScale } from '@/components/motion/PressableScale';
import { useTheme } from '@/providers/ThemeProvider';

import { nextLine } from '../lib/loyaltyCopy';

export function MembershipRow({ membership, onPress }) {
  const theme = useTheme();

  return (
    <PressableScale
      accessibilityLabel={`${membership.name}, ${membership.tier.name}. Change`}
      haptic="selection"
      onPress={onPress}
      scaleTo={0.99}
      dimTo={0.96}
      hitSlop={0}
      style={[styles.row, { padding: theme.spacing.lg, gap: theme.spacing.md }]}
    >
      <View style={styles.text}>
        <Text style={[theme.textStyles.label, { color: theme.colors.textMuted }]}>{membership.name}</Text>
        <Text style={[theme.textStyles.bodyStrong, { color: theme.colors.text }]}>{membership.tier.name}</Text>
        <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>{nextLine(membership)}</Text>
      </View>
      <ChevronRightIcon size={18} color={theme.colors.textFaint} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  text: { flex: 1, gap: 2 },
});
