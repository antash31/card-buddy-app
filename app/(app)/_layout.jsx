// #genai: Authenticated area. A Stack, with one curved bar over it on Cards and the four tools it
// leads to. Everywhere else there is no bar and back is the system gesture.
import { Stack, usePathname } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { NavBar } from '@/components/navigation/NavBar';
import { NavReserveContext } from '@/components/navigation/NavReserveContext';
import { BAR_RESERVE, showsNavBar } from '@/components/navigation/navItems';
import { useCurtainStore } from '@/features/profile/store/curtainStore';
import { ReminderSync } from '@/features/credit-health/components/ReminderSync';
import { useTheme } from '@/providers/ThemeProvider';

export const unstable_settings = { initialRouteName: 'index' };

export default function AppLayout() {
  const theme = useTheme();
  const onBarScreen = showsNavBar(usePathname());
  // The bar steps out of the way while the account curtain covers the screen.
  const curtainOpen = useCurtainStore((state) => state.open);

  return (
    <NavReserveContext.Provider value={onBarScreen ? BAR_RESERVE : 0}>
      <View style={styles.root}>
        <ReminderSync />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: theme.colors.background },
          }}
        />
        {onBarScreen && !curtainOpen ? <NavBar /> : null}
      </View>
    </NavReserveContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
