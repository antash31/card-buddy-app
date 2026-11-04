// #genai: Shell for the signed-in area.
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useNavReserve } from '@/components/navigation/NavReserveContext';
import { AmbientBackground } from '@/components/surfaces/AmbientBackground';
import { useTheme } from '@/providers/ThemeProvider';

export function AppScreen({ children, scroll = true, contentStyle, stickyFooter, refreshControl }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const navReserve = useNavReserve();

  const padding = {
    paddingTop: insets.top + theme.spacing.lg,
    paddingHorizontal: theme.metrics.gutter,
    paddingBottom: navReserve || insets.bottom + theme.spacing.xl,
  };

  // Soft cards need room to breathe: 20pt between them, a touch more than a typical list gap.
  const gap = theme.spacing.lg + theme.spacing.xs;

  const body = scroll ? (
    <ScrollView
      contentContainerStyle={[styles.content, padding, { gap }, contentStyle]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      showsVerticalScrollIndicator={false}
      refreshControl={refreshControl}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.content, padding, { gap }, contentStyle]}>{children}</View>
  );

  return (
    <AmbientBackground>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {body}
        {stickyFooter}
      </KeyboardAvoidingView>
    </AmbientBackground>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
  },
});
