// #genai: First screen an unauthenticated visitor sees: the mark, one line, two actions.
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '@/components/actions/PrimaryButton';
import { SecondaryButton } from '@/components/actions/SecondaryButton';
import { BrandMark } from '@/components/brand/BrandMark';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Reveal } from '@/components/motion/Reveal';
import { useTheme } from '@/providers/ThemeProvider';
import { stagger } from '@/theme/motion';

export function WelcomeScreen() {
  const theme = useTheme();
  const router = useRouter();

  return (
    <AuthLayout contentStyle={styles.content}>
      <Reveal delay={stagger(0)}>
        <BrandMark />
      </Reveal>

      <Reveal delay={stagger(1)}>
        <Text style={[theme.textStyles.hero, { color: theme.colors.text }]}>
          Know which card to reach for.
        </Text>
      </Reveal>

      <View style={{ gap: theme.spacing.md }}>
        <Reveal delay={stagger(2)}>
          <PrimaryButton label="Create an account" onPress={() => router.push('/sign-up')} />
        </Reveal>

        <Reveal delay={stagger(3)}>
          <SecondaryButton label="Sign in" onPress={() => router.push('/sign-in')} />
        </Reveal>
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    justifyContent: 'center',
    gap: 40,
  },
});
