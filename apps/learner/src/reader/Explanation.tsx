import type { OptionKey, Question } from '@skillrx/contracts';
import { font, radius, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, Text, View } from 'react-native';
import { Rich } from './blocks/Rich';
import { tabBody, tabsFor, type TabId } from './explanationTabs';
import { plain } from './model';
import { verdictLine } from './options';
import { TabBar } from './TabBar';
import { readerButtons, useReaderTheme } from './theme';
import type { Answer } from './useAnswers';

interface Props {
  question: Question;
  answer: Answer & { status: 'done' };
  /** The sheet lies over the question, so it says the question and the answer; the side panel sits beside it. */
  variant: 'sheet' | 'panel';
  /** "Show the pearl": back to the block that teaches it, after a wrong pick. */
  showBlock?: { noun: string; go: () => void };
  onClose: () => void;
}

/**
 * Medico's fuller explanation (canon 07 part 2), opened from the verdict in the note (`QuestionVerdict`): the verdict
 * again, then the tabs (why your pick felt right, why the answer is right, the clue, all options, references) and a way
 * back to the teaching block. She has read why the answer is right in the note, so it opens on what is new to her. Peer
 * %, Rx's memory line and "Report an error" are not built yet.
 */
export function Explanation({ question: q, answer, variant, showBlock, onClose }: Props) {
  const t = useReaderTheme();
  const correct = !!answer.correct;
  const right: OptionKey = answer.correctOption ?? q.correct;
  const tabs = tabsFor(q, correct);
  const [tab, setTab] = useState<TabId>(correct ? 'cue' : 'pick');
  const verdict = useRef<ComponentRef<typeof Text>>(null);
  // Focus goes to the verdict as the explanation opens (after the sheet has slid in), and it is announced politely.
  useEffect(() => {
    const id = setTimeout(() => {
      const v = verdict.current;
      if (!v) return;
      if (Platform.OS === 'web') (v as unknown as { focus?: () => void }).focus?.();
      else AccessibilityInfo.sendAccessibilityEvent(v, 'focus');
    }, 350);
    return () => clearTimeout(id);
  }, []);
  return (
    <View style={styles.root}>
      <Text ref={verdict} accessibilityRole="header" accessibilityLiveRegion="polite" {...(Platform.OS === 'web' ? { tabIndex: -1 as const } : null)} style={[styles.verdict, { color: t.ink }]}>{verdictLine(correct, right)}</Text>
      <Text style={[styles.sub, { color: t.muted }]} numberOfLines={2}>
        {variant === 'sheet' ? plain(q.stem) : answer.confidence === 'sure' ? 'You were sure' : 'You were guessing'}
      </Text>
      {variant === 'sheet' && !correct ? (
        <Text style={[styles.pick, { color: t.secondary }]}>{`Your answer: ${answer.chosen}`}</Text>
      ) : null}
      <TabBar tabs={tabs} value={tab} onChange={setTab} surface={variant === 'panel' ? t.panel : t.sheet} accent={correct ? t.teal : t.amber} />
      <View style={[styles.body, variant === 'panel' && { backgroundColor: t.surface, borderRadius: radius.md, padding: 14 }]}>
        {tabBody(q, tab, answer.chosen).map((p, i) => (
          <Rich key={i} serif spans={p} style={[styles.para, { color: t.body }]} />
        ))}
      </View>
      <View style={styles.links}>
        {!correct && showBlock ? (
          <Button variant="link" label={`Show ${showBlock.noun}`} onPress={showBlock.go} colors={readerButtons(t)} />
        ) : null}
      </View>
      {/* In the sheet, "Keep reading" is pinned under the scrolling explanation (ExplanationSheet), never below the fold. */}
      {variant === 'panel' ? <Button label="Keep reading" onPress={onClose} colors={readerButtons(t)} style={styles.keep} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 10 },
  verdict: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line },
  sub: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, marginTop: -6 },
  pick: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  body: { gap: 8 },
  para: { fontFamily: font.note, fontSize: type.note.size, lineHeight: type.note.line },
  links: { flexDirection: 'row', marginHorizontal: -8 },
  keep: { marginTop: 4 },
});
