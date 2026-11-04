// #genai: The Benefits tab — what the card costs, the milestones, gifts, lounges and other free things it
// gives, and every other charge. One big line for the price, then plain rows.
import { View } from 'react-native';

import { useTheme } from '@/providers/ThemeProvider';

import { CHARGE_CLASS_ORDER, chargeView, notCountedLine } from '../lib/rewardsCopy';
import { Block, Headline, Note, Row } from './Minimal';
import { TermNote } from './TermNote';

export function BenefitsPanel({ view, details }) {
  const theme = useTheme();
  // The first line only says the price again in words; the big figure above already has.
  const [, ...rest] = view.cost.lines;
  const charges = details?.charges ?? [];
  const ordered = CHARGE_CLASS_ORDER.flatMap((feeClass) => charges.filter((charge) => charge.feeClass === feeClass));
  const notCounted = details ? notCountedLine(details.exclusions) : null;

  return (
    <View style={{ gap: theme.spacing.xl + theme.spacing.sm }}>
      <Block label="Cost">
        <Headline main={view.cost.figure} tail={view.cost.unit} />
        {rest.map((line) => (
          <Note key={line}>{line}</Note>
        ))}
        {view.cost.terms.map((term) => (
          <TermNote key={term.key} word={term.word} text={term.text} />
        ))}
        {notCounted ? <Note>{notCounted}</Note> : null}
        {ordered.length > 0 ? (
          <View>
            {ordered.map((charge) => {
              const each = chargeView(charge);
              return <Row key={each.id} title={each.label} sub={each.lines} value={each.amount} />;
            })}
          </View>
        ) : null}
      </Block>

      {view.sections.map((section) => (
        <Block key={section.key} label={section.title}>
          {section.intro ? <TermNote word="Lounge" text={section.intro} /> : null}
          <View>
            {section.items.map((item) => {
              const [title, ...more] = item.lines;
              return (
                <View key={item.id}>
                  <Row title={title} sub={[...more, ...item.dates]} />
                  {item.terms.map((term) => (
                    <TermNote key={term.key} word={term.word} text={term.text} />
                  ))}
                </View>
              );
            })}
          </View>
        </Block>
      ))}

      {view.missing ? <Note>{view.missing}</Note> : null}
    </View>
  );
}
