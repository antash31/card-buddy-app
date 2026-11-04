// #genai: Authenticated area — no navigation bar. Cards is home; every other screen is one push away
// and back is the system gesture.
import { Stack } from 'expo-router';

import { ReminderSync } from '@/features/credit-health/components/ReminderSync';
import { useTheme } from '@/providers/ThemeProvider';

export const unstable_settings = { initialRouteName: 'index' };

export default function AppLayout() {
  const theme = useTheme();

  return (
    <>
      <ReminderSync />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      />
    </>
  );
}
