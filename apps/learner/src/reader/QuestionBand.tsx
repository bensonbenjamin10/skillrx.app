import type { OptionKey, Question } from '@skillrx/contracts';
import { font, radius, type } from '@skillrx/tokens';
import { useReaderLayout } from '@skillrx/ui';
import { useContext, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { BoxLabel } from './blocks/BoxLabel';
import { InsideBox } from './blocks/insideBox';
import { ChoiceList } from './ChoiceList';
import type { OptionState } from './OptionRow';
import { QuestionStem } from './QuestionStem';
import { useReaderTheme } from './theme';

/** How far the band runs past the note's words, and its words' own side padding: the words of both start on one line. */
const PAST = 20;

interface Props {
  label: string;
  stem: Question['stem'];
  options: Question['options'];
  stateOf: (k: OptionKey) => OptionState;
  /** Omitted once the question is answered. */
  onPick?: (k: OptionKey) => void;
  /** What stands under the options: how sure she is, then the verdict and the reason. */
  children?: ReactNode;
}

/**
 * A question asked in the note (boards ReaderPhonePick, ReaderPhoneAnswered, ReaderSideAnswered; ADR-0035 §7): a tinted
 * band, edge to edge on a phone, a little past the words on tablet and web, with the options as ruled rows and what
 * comes of the pick under them. The same band in the warm-up. In a case's step it keeps to the case's box.
 */
export function QuestionBand({ label, stem, options, stateOf, onPick, children }: Props) {
  const t = useReaderTheme();
  const phone = useReaderLayout().layoutClass === 'phone';
  const inside = useContext(InsideBox);
  const pad = inside ? 14 : PAST;
  return (
    <View style={[styles.band, { backgroundColor: t.tealTint, borderRadius: inside ? radius.md : phone ? 0 : radius.lg, marginHorizontal: inside ? 0 : -PAST }]}>
      <View style={[styles.head, { paddingHorizontal: pad }]}>
        <BoxLabel style={[styles.label, { color: t.tealText }]}>{label}</BoxLabel>
        <QuestionStem spans={stem} large={!phone && !inside} />
      </View>
      <ChoiceList options={options} stateOf={stateOf} onPick={onPick} pad={pad} />
      {children ? <View style={[styles.foot, { paddingHorizontal: pad, borderTopColor: t.tealRule }]}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  band: { paddingTop: 14, overflow: 'hidden' },
  head: { paddingBottom: 10, gap: 3 },
  label: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line },
  foot: { borderTopWidth: 1, paddingVertical: 14, gap: 8 },
});
