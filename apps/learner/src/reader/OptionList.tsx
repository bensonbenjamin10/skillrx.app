import type { OptionKey, Question } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { Tick } from '../library/book/Tick';
import { Rich } from './blocks/Rich';
import { plain } from './model';
import { othersLine } from './options';
import { useGrown } from './textSize';
import { useReaderTheme } from './theme';
import type { Answer } from './useAnswers';

interface Props {
  question: Question;
  answer: Answer & { status: 'done' };
}

/**
 * Every option with why it is right or not and, once enough doctors have answered, how others answered (R1-271, boards
 * Main, AfterRight, TooFew, Side): the share who picked it on their first answer, and a bar. With too few there are no
 * numbers, no bars and no word of it. The right one has the tick; hers says "Your answer.".
 */
export function OptionList({ question: q, answer }: Props) {
  const t = useReaderTheme();
  const grow = useGrown();
  const right: OptionKey = answer.correctOption ?? q.correct;
  const { others } = answer;
  const percentOf = new Map(others?.shares.map((s) => [s.key, s.percent] as const));
  return (
    <View>
      {others ? <Text style={grow([styles.whose, { color: t.muted }])}>{othersLine(others)}</Text> : null}
      <View role="list" style={others ? styles.roomy : styles.list}>
        {q.options.map((o) => {
          const percent = percentOf.get(o.key);
          const yours = o.key === answer.chosen;
          const said = [`${o.key}. ${plain(o.text)}`, o.key === right ? 'the right answer' : null, percent === undefined ? null : `${percent}% chose it`].filter(Boolean).join(', ');
          return (
            <View key={o.key} role="listitem">
              <View accessible accessibilityLabel={said} style={styles.row}>
                <Text style={grow([styles.letter, { color: t.tealText }])}>{o.key}</Text>
                <Rich spans={o.text} style={[styles.name, { color: t.ink }]} />
                {o.key === right ? <Tick tint={t.tealText} /> : null}
                {percent === undefined ? null : <Text style={grow([styles.percent, { color: t.ink }])}>{`${percent}%`}</Text>}
              </View>
              {percent === undefined ? null : (
                <View aria-hidden style={[styles.track, { backgroundColor: t.track }]}>
                  <View style={[styles.bar, { width: `${percent}%`, backgroundColor: o.key === right ? t.teal : t.muted }]} />
                </View>
              )}
              <Text style={grow([styles.why, { color: t.body }])}>
                {yours ? <Text style={[styles.yours, { color: answer.correct ? t.tealText : t.amberText }]}>{'Your answer. '}</Text> : null}
                <Rich spans={q.explanation.allOptions[o.key] ?? []} style={[styles.why, { color: t.body }]} />
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  whose: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, marginBottom: 12 },
  list: { gap: 11 },
  roomy: { gap: 13 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  letter: { alignSelf: 'flex-start', minWidth: 18, fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line },
  name: { flex: 1, minWidth: 0, fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line },
  percent: { minWidth: 44, textAlign: 'right', fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line, fontVariant: ['tabular-nums'] },
  track: { height: 6, borderRadius: 3, marginTop: 5, marginBottom: 6, overflow: 'hidden' },
  bar: { height: 6, borderRadius: 3 },
  yours: { fontFamily: font.uiSemibold },
  why: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
});
