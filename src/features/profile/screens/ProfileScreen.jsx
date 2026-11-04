// #genai: Account: who is signed in, transaction tracking, appearance, sign out. Four things. It lives
// in the curtain that pulls down from the top of Cards; `onClose` puts the curtain away before leaving.
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Chip } from '@/components/actions/Chip';
import { SecondaryButton } from '@/components/actions/SecondaryButton';
import { ToolRow } from '@/components/actions/ToolRow';
import { DeviceIcon, MoonIcon, SunIcon } from '@/components/icons';
import { AppScreen } from '@/components/layout/AppScreen';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { Surface } from '@/components/surfaces/Surface';
import { useSignOut } from '@/features/auth/hooks/useAuthActions';
import { useTheme } from '@/providers/ThemeProvider';
import { useAuthStore } from '@/store/authStore';
import { useSettingsStore } from '@/store/settingsStore';

const THEME_OPTIONS = [
  { value: 'system', label: 'System', Icon: DeviceIcon },
  { value: 'light', label: 'Light', Icon: SunIcon },
  { value: 'dark', label: 'Dark', Icon: MoonIcon },
];

export function ProfileScreen({ onClose }) {
  const theme = useTheme();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const profile = useAuthStore((state) => state.profile);
  const signOut = useSignOut();

  const preference = useSettingsStore((state) => state.themePreference);
  const setPreference = useSettingsStore((state) => state.setThemePreference);

  return (
    <AppScreen>
      <ScreenHeader title={profile?.fullName ?? 'Account'} titleLines={2} />
      <Text style={[theme.textStyles.body, { color: theme.colors.textMuted }]}>{user?.email ?? ''}</Text>

      <Surface padded={false}>
        <ToolRow
          title="Transaction tracking"
          onPress={() => {
            onClose?.();
            router.push('/tracking');
          }}
        />
      </Surface>

      <View style={[styles.options, { gap: theme.spacing.sm }]}>
        {THEME_OPTIONS.map(({ value, label, Icon }) => (
          <Chip
            key={value}
            label={label}
            icon={Icon}
            selected={preference === value}
            onPress={() => setPreference(value)}
            style={styles.option}
          />
        ))}
      </View>

      <SecondaryButton label="Sign out" loading={signOut.isPending} onPress={() => signOut.mutate()} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  options: {
    flexDirection: 'row',
  },
  option: {
    flex: 1,
  },
});
