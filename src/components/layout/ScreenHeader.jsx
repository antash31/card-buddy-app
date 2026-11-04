// #genai: The screen header — a title, and at most one action beside it. Nothing else: the title says
// what the screen is, so there is no category line above it and no explanation under it.
import { StyleSheet, Text, View } from 'react-native';

import { Reveal } from '@/components/motion/Reveal';
import { useTheme } from '@/providers/ThemeProvider';
import { stagger } from '@/theme/motion';

export function ScreenHeader({
  title,
  trailing,
  // Set this where the title comes from user data. An unusually long name at display size will
  // otherwise push everything below it off the screen.
  titleLines,
  animate = true,
}) {
  const theme = useTheme();

  const wrap = (children) => (animate ? <Reveal delay={stagger(1)}>{children}</Reveal> : children);

  return (
    <View style={[styles.row, { gap: theme.spacing.lg }]}>
      <View style={styles.title}>
        {wrap(
          <Text
            numberOfLines={titleLines}
            style={[theme.textStyles.display, { color: theme.colors.text }]}
          >
            {title}
          </Text>,
        )}
      </View>

      {trailing ? wrap(<View style={[styles.trailing, { gap: theme.spacing.sm }]}>{trailing}</View>) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  title: {
    flex: 1,
  },
  trailing: {
    flexDirection: 'row',
  },
});
