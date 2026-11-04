// #genai: The Rewards tab — how the card earns, as little as can say it: the everyday rate as one line,
// the better rates as rows with their multiple, what limits them, what earns nothing as one line, and how
// the reward is spent. Parts the catalog has nothing for are left out.
import { Text, View } from 'react-native';

import { formatLongDate } from '@/lib/dates';
import { useTheme } from '@/providers/ThemeProvider';

import {
  REWARDS_EMPTY,
  capLines,
  conditionLines,
  dateLines,
  headlineRate,
  nothingEarnedLine,
  placesWords,
  routeView,
  shortRate,
  timesBadge,
} from '../lib/rewardsCopy';
import { Block, Headline, Note, Row } from './Minimal';

export function RewardsPanel({ details }) {
  const theme = useTheme();
  const { earn, caps, exclusions, routes, paysPoints } = details;
  const base = earn.base[0];
  const nothing = nothingEarnedLine(exclusions);

  if (!base && earn.bonus.length === 0 && caps.length === 0 && !nothing) {
    return <Text style={[theme.textStyles.body, { color: theme.colors.textMuted }]}>{REWARDS_EMPTY}</Text>;
  }

  return (
    <View style={{ gap: theme.spacing.xl + theme.spacing.sm }}>
      <Block label="Earn">
        {base ? (
          <>
            <Headline main={headlineRate(base)} tail={base.places.length ? placesWords(base.places) : 'on everything'} />
            {conditionLines(base).map((line) => (
              <Note key={line}>{line}</Note>
            ))}
          </>
        ) : null}
        <View>
          {earn.bonus.map((group) => {
            const badge = timesBadge(group);
            return (
              <Row
                key={group.id}
                title={group.places.length ? placesWords(group.places) : 'Some buys'}
                sub={[...conditionLines(group), ...dateLines(group, formatLongDate)]}
                value={badge ?? shortRate(group)}
                valueSub={badge ? shortRate(group) : null}
                accent={Boolean(badge)}
              />
            );
          })}
        </View>
        {nothing ? <Note>{nothing}</Note> : null}
      </Block>

      {caps.length > 0 ? (
        <Block label="Limits">
          <View>
            {caps.map((cap) => {
              const [lead, ...rest] = capLines(cap);
              return <Row key={cap.id} title={lead} sub={rest} />;
            })}
          </View>
        </Block>
      ) : null}

      {routes.length > 0 ? (
        <Block label={paysPoints ? 'Spend your points' : 'Use your reward'}>
          <View>
            {routes.map((route) => {
              const view = routeView(route);
              return <Row key={view.id} title={view.title} sub={[view.isDefault ? 'The usual way.' : null, ...view.lines]} value={view.value} />;
            })}
          </View>
        </Block>
      ) : null}
    </View>
  );
}
