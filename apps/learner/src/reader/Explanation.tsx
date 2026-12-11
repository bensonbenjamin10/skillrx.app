import type { OptionKey, Question } from '@skillrx/contracts';
import { font, radius, touchTarget, type } from '@skillrx/tokens';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Rich } from './blocks/Rich';
import { tabBody, tabsFor, type TabId } from './explanationTabs';
import { plain } from './model';
import { OptionRow } from './OptionRow';
import { optionState } from './options';
import { StillConfused } from './StillConfused';
import { useReaderTheme } from './theme';
import type { Answer } from './useAnswers';

interface Props {
  question: Question;
  answer: Answer & { status: 'done' };
  /** Wrong answers on this question so far (the server's count). Two or more offers "Still confused?". */
  misses: number;
  /** The phone sheet repeats the options and uses short tab names; the side panel sits beside the question. */
  variant: 'sheet' | 'panel';
  /** "↩ Show me the pearl": back to the block that teaches it, after a wrong pick. */
  showBlock?: { noun: string; go: () => void };
  onClose: () => void;
}

/**
 * Medico's explanation (canon 07 part 2; boards "Explain", "Reader, tablet"): the verdict, then the tabs (why your
 * pick felt right, why the answer is right, memory cue, all options, references), a way back to the teaching block,
 * and "Still confused?" after two misses. Peer %, Rx's memory line and "Report an error" are not built yet.
 */
export function Explanation({ question: q, answer, misses, variant, showBlock, onClose }: Props) {
  const t = useReaderTheme();
  const correct = !!answer.correct;
  const right: OptionKey = answer.correctOption ?? q.correct;
  const tabs = tabsFor(q, answer.chosen, correct, variant === 'sheet');
  const [tab, setTab] = useState<TabId>(tabs[0]!.id);
  const [deck, setDeck] = useState(false);
  const offerDeck = !correct && misses >= 2 && !!q.stillConfused?.length;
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
      <Text ref={verdict} accessibilityRole="header" accessibilityLiveRegion="polite" {...(Platform.OS === 'web' ? { tabIndex: -1 as const } : null)} style={[styles.verdict, { color: t.ink }]}>{correct ? `Right. It's ${right}.` : `Not quite. It's ${right}.`}</Text>
      <Text style={[styles.sub, { color: t.muted }]} numberOfLines={2}>
        {variant === 'sheet' ? plain(q.stem) : answer.confidence === 'sure' ? 'You were sure' : 'You were guessing'}
      </Text>
      {variant === 'sheet' ? (
        <View style={styles.options}>
          {q.options.map((o) => <OptionRow key={o.key} k={o.key} text={o.text} state={optionState(o.key, answer, null, q.correct)} />)}
        </View>
      ) : null}
      {deck && q.stillConfused ? (
        <StillConfused cards={q.stillConfused} onDone={() => setDeck(false)} />
      ) : (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.tabs, { borderBottomColor: t.border }]} contentContainerStyle={styles.tabRow}>
            {tabs.map((x) => {
              const on = x.id === tab;
              return (
                <Pressable key={x.id} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => setTab(x.id)} style={[styles.tab, on && { borderBottomColor: correct ? t.teal : t.amber }]}>
                  <Text style={[styles.tabText, { color: on ? t.ink : t.muted }, on && styles.tabOn]}>{x.label}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <View style={[styles.body, variant === 'panel' && { backgroundColor: t.surface, borderRadius: radius.md, padding: 14 }]}>
            {tabBody(q, tab, answer.chosen).map((p, i) => (
              <Rich key={i} serif spans={p} style={[styles.para, { color: t.body }]} />
            ))}
          </View>
          <View style={styles.links}>
            {!correct && showBlock ? (
              <Pressable accessibilityRole="button" onPress={showBlock.go} style={styles.link}>
                <Text style={[styles.linkText, { color: t.tealText }]}>{`↩ Show me ${showBlock.noun}`}</Text>
              </Pressable>
            ) : null}
            {offerDeck ? (
              <Pressable accessibilityRole="button" onPress={() => setDeck(true)} style={styles.link}>
                <Text style={[styles.linkText, { color: t.tealText }]}>Still confused?</Text>
              </Pressable>
            ) : null}
          </View>
        </>
      )}
      <Pressable accessibilityRole="button" onPress={onClose} style={({ pressed }) => [styles.keep, { backgroundColor: t.teal }, pressed && styles.dim]}>
        <Text style={[styles.keepText, { color: t.onAccent }]}>Keep reading</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 10 },
  verdict: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line },
  sub: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, marginTop: -6 },
  options: { gap: 6, marginTop: 4 },
  tabs: { borderBottomWidth: 1, flexGrow: 0 },
  tabRow: { gap: 18 },
  tab: { paddingVertical: 10, borderBottomWidth: 2, borderBottomColor: 'transparent', minHeight: touchTarget, justifyContent: 'center' },
  tabText: { fontFamily: font.ui, fontSize: type.label.size },
  tabOn: { fontFamily: font.uiSemibold },
  body: { gap: 8 },
  para: { fontFamily: font.note, fontSize: type.note.size, lineHeight: type.note.line },
  links: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  link: { minHeight: touchTarget, justifyContent: 'center' },
  linkText: { fontFamily: font.uiSemibold, fontSize: type.label.size },
  keep: { alignSelf: 'flex-end', height: 48, paddingHorizontal: 22, borderRadius: radius.lg, justifyContent: 'center', marginTop: 4 },
  keepText: { fontFamily: font.uiSemibold, fontSize: type.body.size },
  dim: { opacity: 0.85 },
});
