import type { Question } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import { Button, useReaderLayout } from '@skillrx/ui';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Rich } from './blocks/Rich';
import { tabBody, type TabId } from './explanationTabs';
import { FoldChevron } from './FoldChevron';
import { OptionList } from './OptionList';
import { ReportLink } from './report/ReportLink';
import type { QuestionReport } from './report/useReport';
import { useGrown } from './textSize';
import { readerButtons, useReaderTheme } from './theme';
import type { Answer } from './useAnswers';

interface Props {
  question: Question;
  answer: Answer & { status: 'done' };
  /** To the block that teaches it; null where the note shows none. */
  onTaught: (() => void) | null;
  onAsk: () => void;
  report: QuestionReport;
}

type Fold = 'options' | 'refs';
/** From this wide the margin reads a size up (board ReaderUltraSide). */
const ROOMY = 400;

/**
 * What else there is to say about her answer, in the margin beside the question (boards ReaderSideAnswered,
 * ReaderUltraSide; ADR-0035 §5): why her pick felt right, what to remember, and the way to the rest, which opens here
 * too. Where there is no margin the same words are behind a link (`QuestionVerdict`, `Explanation`).
 */
export function QuestionMore({ question: q, answer, onTaught, onAsk, report }: Props) {
  const t = useReaderTheme();
  const grow = useGrown();
  const size = useReaderLayout().asideWidth >= ROOMY ? type.aside : type.body;
  const [open, setOpen] = useState<Fold | null>(null);
  const part = (tab: Exclude<TabId, 'options'>, head: string) => {
    const words = tabBody(q, tab, answer.chosen).filter((p) => p.length > 0);
    if (!words.length) return null;
    return (
      <View key={tab}>
        <Text accessibilityRole="header" style={grow([styles.head, { color: t.ink }])}>{head}</Text>
        {words.map((p, i) => <Rich key={i} spans={p} style={{ fontFamily: font.ui, fontSize: size.size, lineHeight: size.line, color: t.body }} />)}
      </View>
    );
  };
  const link = (label: string, onPress: () => void) => <Button variant="link" label={label} onPress={onPress} colors={readerButtons(t)} />;
  const fold = (f: Fold, label: string) => <Button variant="link" label={label} onPress={() => setOpen(open === f ? null : f)} expanded={open === f} iconAfter={<FoldChevron open={open === f} tint={t.tealText} />} colors={readerButtons(t)} />;
  return (
    <View role="region" accessibilityLabel="More on this question" style={styles.root}>
      {answer.correct ? null : part('pick', `Why ${answer.chosen} felt right`)}
      {part('cue', 'Remember')}
      <View style={styles.links}>
        {onTaught ? link('Show where it’s taught', onTaught) : null}
        {q.explanation.references.length > 0 ? fold('refs', 'References') : null}
        {link('Ask Rx', onAsk)}
        {fold('options', answer.others ? 'How others answered' : 'All four options')}
        <ReportLink report={report} />
      </View>
      {open === 'refs' ? part('refs', 'References') : null}
      {open === 'options' ? <OptionList question={q} answer={answer} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 14, paddingTop: 7 },
  head: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  // A link's words start on the margin's line; its own side padding stands outside it.
  links: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 0, marginHorizontal: -8, marginTop: -8 },
});
