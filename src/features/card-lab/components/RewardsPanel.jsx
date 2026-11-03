// #genai: The Rewards tab — how the card earns, where it earns more, what limits it, what earns
// nothing, and how its points can be spent. Sections the catalog has nothing for are left out.
import { Text, View } from 'react-native';

import { SectionLabel } from '@/components/layout/SectionLabel';
import { Rule } from '@/components/surfaces/Rule';
import { Surface } from '@/components/surfaces/Surface';
import { useTheme } from '@/providers/ThemeProvider';

import { EARN_NOTE, REWARDS_EMPTY, capLines, exclusionLine, placesWords, routeView } from '../lib/rewardsCopy';
import { EarnRow } from './EarnRow';

function Section({ title, count, children }) {
  const theme = useTheme();

  return (
    <View style={{ gap: theme.spacing.md }}>
      <SectionLabel label={title} count={count} />
      {children}
    </View>
  );
}

function Rows({ items, render }) {
  const theme = useTheme();

  return (
    <Surface contentStyle={{ gap: theme.spacing.lg }}>
      {items.map((item, index) => (
        <View key={item.id} style={{ gap: theme.spacing.lg }}>
          {index > 0 ? <Rule /> : null}
          {render(item)}
        </View>
      ))}
    </Surface>
  );
}

export function RewardsPanel({ details }) {
  const theme = useTheme();
  const { earn, caps, exclusions, routes, paysPoints } = details;
  const earns = earn.base.length + earn.bonus.length + earn.same.length > 0;

  if (!earns && caps.length === 0 && exclusions.length === 0) {
    return <Text style={[theme.textStyles.body, { color: theme.colors.textMuted }]}>{REWARDS_EMPTY}</Text>;
  }

  return (
    <View style={{ gap: theme.spacing.lg + theme.spacing.xs }}>
      {earn.base.length > 0 ? (
        <Section title="On most buys">
          <Rows items={earn.base} render={(group) => <EarnRow group={group} />} />
        </Section>
      ) : null}

      {earn.bonus.length > 0 ? (
        <Section title="Where you earn more" count={earn.bonus.length}>
          <Rows items={earn.bonus} render={(group) => <EarnRow group={group} everywhereLabel="On some buys" />} />
        </Section>
      ) : null}

      {earn.same.length > 0 ? (
        <Section title="Named, but no extra">
          <Surface contentStyle={{ gap: theme.spacing.sm }}>
            {earn.same.map((group) => (
              <Text key={group.id} style={[theme.textStyles.body, { color: theme.colors.textMuted }]}>
                <Text style={[theme.textStyles.bodyStrong, { color: theme.colors.text }]}>{placesWords(group.places)}</Text>
                {' earn the same as everything else.'}
              </Text>
            ))}
          </Surface>
        </Section>
      ) : null}

      {caps.length > 0 ? (
        <Section title="Limits on what you earn" count={caps.length}>
          <Rows
            items={caps}
            render={(cap) => {
              const [lead, ...rest] = capLines(cap);
              return (
                <View style={{ gap: theme.spacing.xs }}>
                  <Text style={[theme.textStyles.bodyStrong, { color: theme.colors.text }]}>{lead}</Text>
                  {rest.map((line) => (
                    <Text key={line} style={[theme.textStyles.body, { color: theme.colors.textMuted }]}>
                      {line}
                    </Text>
                  ))}
                </View>
              );
            }}
          />
        </Section>
      ) : null}

      {exclusions.length > 0 ? (
        <Section title="Earns nothing on" count={exclusions.length}>
          <Surface contentStyle={{ gap: theme.spacing.sm }}>
            {exclusions.map((exclusion) => (
              <Text key={exclusion.id} style={[theme.textStyles.body, { color: theme.colors.text }]}>
                {`•  ${exclusionLine(exclusion)}`}
              </Text>
            ))}
          </Surface>
        </Section>
      ) : null}

      {routes.length > 0 ? (
        <Section title={paysPoints ? 'Spending your points' : 'Using your reward'} count={routes.length}>
          <Rows
            items={routes}
            render={(route) => {
              const view = routeView(route);
              return (
                <View style={{ gap: theme.spacing.xs }}>
                  <Text style={[theme.textStyles.bodyStrong, { color: theme.colors.text }]}>
                    {view.title}
                    {view.isDefault ? <Text style={[theme.textStyles.label, { color: theme.colors.primary }]}>{'  · usual way'}</Text> : null}
                  </Text>
                  <Text style={[theme.textStyles.body, { color: theme.colors.textMuted }]}>{view.value}</Text>
                  {view.lines.map((line) => (
                    <Text key={line} style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>
                      {line}
                    </Text>
                  ))}
                </View>
              );
            }}
          />
        </Section>
      ) : null}

      <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>{EARN_NOTE}</Text>
    </View>
  );
}
