// #genai: "Other charges" — every charge the catalog lists beyond the yearly and joining price,
// grouped by when it is charged. Each keeps the bank's own name; the sentences around it are plain.
import { Text, View } from 'react-native';

import { SectionLabel } from '@/components/layout/SectionLabel';
import { Rule } from '@/components/surfaces/Rule';
import { Surface } from '@/components/surfaces/Surface';
import { useTheme } from '@/providers/ThemeProvider';

import { CHARGES_NOTE, CHARGE_CLASS_ORDER, chargeClassTitle, chargeView } from '../lib/rewardsCopy';

export function ChargesSection({ charges }) {
  const theme = useTheme();
  if (charges.length === 0) return null;

  return (
    <View style={{ gap: theme.spacing.lg + theme.spacing.xs }}>
      {CHARGE_CLASS_ORDER.map((feeClass) => {
        const group = charges.filter((charge) => charge.feeClass === feeClass);
        if (group.length === 0) return null;

        return (
          <View key={feeClass} style={{ gap: theme.spacing.md }}>
            <SectionLabel label={chargeClassTitle(feeClass)} count={group.length} />
            <Surface contentStyle={{ gap: theme.spacing.lg }}>
              {group.map((charge, index) => {
                const view = chargeView(charge);
                return (
                  <View key={view.id} style={{ gap: theme.spacing.lg }}>
                    {index > 0 ? <Rule /> : null}
                    <View style={{ gap: theme.spacing.xs }}>
                      <Text style={[theme.textStyles.bodyStrong, { color: theme.colors.text }]}>{view.label}</Text>
                      {view.amount ? <Text style={[theme.textStyles.body, { color: theme.colors.text }]}>{view.amount}</Text> : null}
                      {view.lines.map((line) => (
                        <Text key={line} style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>
                          {line}
                        </Text>
                      ))}
                    </View>
                  </View>
                );
              })}
            </Surface>
          </View>
        );
      })}
      <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>{CHARGES_NOTE}</Text>
    </View>
  );
}
