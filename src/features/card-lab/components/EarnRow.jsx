// #genai: One way a card earns: the rate, where it applies, and the small print.
//
// The multiple ("10x") leads when the rate is meaningfully above the card's everyday one, because
// that is the number people scan for. The rate itself is always spelled out beside it, so the badge
// never stands in for the real figure.
import { Text, View } from 'react-native';

import { formatLongDate } from '@/lib/dates';
import { useTheme } from '@/providers/ThemeProvider';

import { conditionLines, dateLines, destinationWords, placesWords, rateFigure, timesBadge } from '../lib/rewardsCopy';

export function EarnRow({ group, everywhereLabel = 'On everything else' }) {
  const theme = useTheme();
  const { figure, unit } = rateFigure(group);
  const badge = timesBadge(group);
  const where = group.places.length ? placesWords(group.places) : everywhereLabel;
  const small = [...conditionLines(group), ...dateLines(group, formatLongDate)];

  return (
    <View
      accessible
      accessibilityLabel={`${where}. ${figure} ${unit}${badge ? `, ${badge} the everyday rate` : ''}. ${small.join(' ')}`}
      style={{ gap: theme.spacing.sm }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
        <View style={{ flex: 1, gap: theme.spacing.hair }}>
          <Text style={[theme.textStyles.bodyStrong, { color: theme.colors.text }]}>{where}</Text>
          <Text style={[theme.textStyles.body, { color: theme.colors.textMuted }]}>
            <Text style={[theme.textStyles.bodyStrong, { color: theme.colors.text }]}>{figure}</Text>
            {` ${unit}`}
          </Text>
        </View>
        {badge ? (
          <View
            style={{
              backgroundColor: theme.colors.primarySubtle,
              borderColor: theme.colors.primaryEdge,
              borderWidth: 1,
              borderRadius: theme.radius.full,
              paddingHorizontal: theme.spacing.md,
              paddingVertical: theme.spacing.xs,
            }}
          >
            <Text style={[theme.textStyles.bodyStrong, { color: theme.colors.primary }]}>{badge}</Text>
          </View>
        ) : null}
      </View>

      {small.map((line) => (
        <Text key={line} style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>
          {line}
        </Text>
      ))}
      <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>{destinationWords(group.destination)}.</Text>
    </View>
  );
}
