// #genai: Three figures under the card's name: what it costs, what it earns on most buys, its best rate.
import { Text, View } from 'react-native';

import { Surface } from '@/components/surfaces/Surface';
import { useTheme } from '@/providers/ThemeProvider';

export function HighlightStrip({ items }) {
  const theme = useTheme();

  return (
    <Surface>
      <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
        {items.map((item) => (
          <View
            key={item.key}
            accessible
            accessibilityLabel={`${item.label}: ${item.value}${item.unit ? ` ${item.unit}` : ''}`}
            style={{ flex: 1, gap: theme.spacing.xs }}
          >
            <Text style={[theme.textStyles.micro, { color: theme.colors.textMuted }]}>{item.label}</Text>
            <Text numberOfLines={1} adjustsFontSizeToFit style={[theme.textStyles.heading, { color: theme.colors.text }]}>
              {item.value}
            </Text>
            {item.unit ? (
              <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>{item.unit}</Text>
            ) : null}
          </View>
        ))}
      </View>
    </Surface>
  );
}
