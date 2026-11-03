// #genai: The three tabs on a card's page — Rewards, Fees & perks, Transactions.
//
// A row of chips, one selected. The selected tab is announced as such, and each chip fills its share
// of the row so all three are thumb-sized on a narrow phone.
import { View } from 'react-native';

import { Chip } from '@/components/actions/Chip';
import { useTheme } from '@/providers/ThemeProvider';

export const CARD_TABS = [
  { key: 'rewards', label: 'Rewards' },
  { key: 'fees', label: 'Fees & perks' },
  { key: 'transactions', label: 'Transactions' },
];

export function CardTabs({ value, onChange }) {
  const theme = useTheme();

  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
      {CARD_TABS.map((tab) => (
        <Chip
          key={tab.key}
          label={tab.label}
          accessibilityRole="tab"
          selected={value === tab.key}
          onPress={() => onChange(tab.key)}
          style={{ flexGrow: 1, flexBasis: 0, justifyContent: 'center' }}
        />
      ))}
    </View>
  );
}
