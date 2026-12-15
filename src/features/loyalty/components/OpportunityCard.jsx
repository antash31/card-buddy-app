// #genai: One thing a member can claim: what it is, why they qualify, and a link to do it.
import { Linking, Text, View } from 'react-native';

import { TextLink } from '@/components/actions/TextLink';
import { Reveal } from '@/components/motion/Reveal';
import { Surface } from '@/components/surfaces/Surface';
import { useTheme } from '@/providers/ThemeProvider';
import { stagger } from '@/theme/motion';

import { becauseLine, eyebrow } from '../lib/loyaltyCopy';

export function OpportunityCard({ opportunity, index }) {
  const theme = useTheme();

  return (
    <Reveal delay={stagger(Math.min(index, 6), 40)}>
      <Surface radius={theme.radius.xl} contentStyle={{ gap: theme.spacing.sm, padding: theme.spacing.lg }}>
        <Text style={[theme.textStyles.micro, { color: theme.colors.primary }]}>{eyebrow(opportunity)}</Text>
        <Text style={[theme.textStyles.title, { color: theme.colors.text }]}>{opportunity.title}</Text>
        <View style={{ gap: theme.spacing.xs }}>
          <Text style={[theme.textStyles.body, { color: theme.colors.text }]}>{opportunity.detail}</Text>
          <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>{becauseLine(opportunity)}</Text>
        </View>
        <TextLink label="See how" onPress={() => Linking.openURL(opportunity.url)} align="start" />
      </Surface>
    </Reveal>
  );
}
