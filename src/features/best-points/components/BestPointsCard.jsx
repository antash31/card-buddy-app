// #genai: One card's answer: one big rupee figure, what it is, and the cash it beats.
//
// Everything else waits behind one tap. The two next-best options sit underneath because "is there
// anything close?" is the only question the answer raises.
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { TextLink } from '@/components/actions/TextLink';
import { CardArt } from '@/components/brand/CardArt';
import { Reveal } from '@/components/motion/Reveal';
import { Rule } from '@/components/surfaces/Rule';
import { Surface } from '@/components/surfaces/Surface';
import { useTheme } from '@/providers/ThemeProvider';
import { stagger } from '@/theme/motion';

import { bridgeLine, hero, routeRow } from '../lib/bestPointsCopy';
import { ValueRow } from './ValueRow';

const NEXT = 2;

function Rows({ routes, hasBalance }) {
  const theme = useTheme();
  return (
    <View style={{ gap: theme.spacing.md }}>
      {routes.map((route, index) => {
        const row = routeRow(route, hasBalance);
        return (
          <View key={row.key} style={{ gap: theme.spacing.md }}>
            {index > 0 ? <Rule /> : null}
            <ValueRow row={row} />
          </View>
        );
      })}
    </View>
  );
}

export function BestPointsCard({ card, index }) {
  const theme = useTheme();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const answer = hero(card);
  const hasBalance = card.balance !== null;
  const rest = card.routes.slice(1);
  const shown = open ? rest : rest.slice(0, NEXT);
  const bridge = bridgeLine(card);

  return (
    <Reveal delay={stagger(Math.min(index, 6), 40)}>
      <Surface radius={theme.radius.xl} contentStyle={{ gap: theme.spacing.lg, padding: theme.spacing.lg }}>
        <View style={[styles.identity, { gap: theme.spacing.sm }]}>
          <CardArt width={40} bank={card.bank} ghost={false} />
          <Text style={[theme.textStyles.label, styles.name, { color: theme.colors.textMuted }]} numberOfLines={1}>
            {card.cardName}
          </Text>
        </View>

        {answer ? (
          <View style={{ gap: theme.spacing.xs }}>
            <Text style={[theme.textStyles.figure, { color: theme.colors.text }]}>{answer.figure}</Text>
            <Text style={[theme.textStyles.body, { color: theme.colors.text }]}>{answer.label}</Text>
            {answer.cash ? (
              <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>{answer.cash}</Text>
            ) : null}
            {!hasBalance ? (
              <TextLink label="Add your balance" onPress={() => router.push('/points-bank')} align="start" />
            ) : null}
          </View>
        ) : (
          <Text style={[theme.textStyles.body, { color: theme.colors.textMuted }]}>
            None of this card’s partners has a value estimate yet.
          </Text>
        )}

        {shown.length > 0 ? (
          <View style={{ gap: theme.spacing.md }}>
            <Rule />
            <Rows routes={shown} hasBalance={hasBalance} />
          </View>
        ) : null}

        {rest.length > NEXT ? (
          <TextLink
            label={open ? 'Show less' : `All ${card.routes.length} options`}
            onPress={() => setOpen((value) => !value)}
            align="start"
          />
        ) : null}

        {bridge ? <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>{bridge}</Text> : null}
      </Surface>
    </Reveal>
  );
}

const styles = StyleSheet.create({
  identity: { flexDirection: 'row', alignItems: 'center' },
  name: { flexShrink: 1 },
});
