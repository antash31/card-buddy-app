// #genai: A tappable row: a title and a chevron. Rows sit together inside one padded-false `Surface`,
// separated by a `Rule`, so a group reads as one list.
import { StyleSheet, Text } from 'react-native';

import { ChevronRightIcon } from '@/components/icons';
import { PressableScale } from '@/components/motion/PressableScale';
import { useTheme } from '@/providers/ThemeProvider';

export function ToolRow({ title, onPress }) {
  const theme = useTheme();

  return (
    <PressableScale
      accessibilityLabel={title}
      haptic="selection"
      onPress={onPress}
      scaleTo={0.99}
      dimTo={0.96}
      hitSlop={0}
      style={[styles.row, { padding: theme.spacing.lg, gap: theme.spacing.md }]}
    >
      <Text style={[theme.textStyles.bodyStrong, styles.title, { color: theme.colors.text }]}>{title}</Text>
      <ChevronRightIcon size={18} color={theme.colors.textFaint} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    flex: 1,
  },
});
