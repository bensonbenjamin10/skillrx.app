import type { OptionKey } from '@skillrx/contracts';
import { font, radius, type } from '@skillrx/tokens';
import { Button, RxMark } from '@skillrx/ui';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, Text, View } from 'react-native';
import { Rich } from '../blocks/Rich';
import { ChoiceList } from '../ChoiceList';
import { ConfidenceButtons } from '../ConfidenceButtons';
import { QuestionStem } from '../QuestionStem';
import { SendProblem } from '../SendProblem';
import { readerButtons, readerQuietButtons, useReaderTheme } from '../theme';
import type { ViewNode } from '../useReaderActions';
import { checkOption, checkView, VERDICT, type Check } from './checks';
import { RxSaid } from './RxSaid';
import type { RxChecks } from './useRxChecks';

const WEB = Platform.OS === 'web';
type TextNode = ComponentRef<typeof Text>;
/** Puts the keyboard (the web) or the screen reader (the apps) on a line; the conversation does the scrolling. */
function focusOn(node: TextNode | null): void {
  if (!node) return;
  if (WEB) (node as unknown as { focus?: (o: { preventScroll: boolean }) => void }).focus?.({ preventScroll: true });
  else AccessibilityInfo.sendAccessibilityEvent(node, 'focus');
}
/** A line that takes the keyboard only by script, and shows no ring for it. */
const TAKES_FOCUS = WEB ? { tabIndex: -1 as const } : null;
// The web's focus ring only: Android cannot parse `outlineStyle: none` (R1-167 device check).
const NO_RING = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null;
/** A card opened this long ago or less was opened by the tap just made: the keyboard follows it. */
const JUST_OPENED_MS = 1500;

interface Props {
  check: Check;
  checks: RxChecks;
  /** The verdict (and what can be done next) has landed in this view: the conversation brings it into sight. */
  onVerdict: (outcome: ViewNode) => void;
}

/**
 * "Check me" (boards Rx2CheckPhone, Rx2CheckTablet, Rx2States2): what the doctor tapped, then a question of the note in
 * a card as wide as the conversation. They pick, say Sure or Guessing as for any question (canon 07), and the server's
 * verdict shows here. A wrong pick is not told the answer: "Why?" shows it with the note's reasons, "Try again" asks
 * afresh. As the card changes (it opens, the verdict lands, a new try begins) the keyboard and the screen reader are
 * put on what is new, since the button that was tapped has gone.
 */
export function RxCheck({ check, checks, onVerdict }: Props) {
  const t = useReaderTheme();
  const q = checks.question(check.questionId);
  const answer = checks.answerOf(check);
  // The pick belongs to one try: "Try again" starts with none.
  const [pick, setPick] = useState<{ tries: number; key: OptionKey } | null>(null);
  const picked = pick?.tries === check.tries ? pick.key : null;
  const view = q ? checkView(check, answer) : 'open';
  const head = useRef<TextNode>(null);
  const verdict = useRef<TextNode>(null);
  const outcome = useRef<ViewNode>(null);
  const was = useRef<typeof view | null>(null);
  const seen = useRef(onVerdict);
  seen.current = onVerdict;
  const { at } = check;
  useEffect(() => {
    const from = was.current;
    was.current = view;
    if (from === view) return;
    if (from === null) {
      if (Date.now() - at < JUST_OPENED_MS) focusOn(head.current);
    } else if (view === 'right' || view === 'wrong' || view === 'why') {
      focusOn(verdict.current);
      if (outcome.current) seen.current(outcome.current);
    } else if (view === 'open' && from !== 'sending' && from !== 'failed') focusOn(head.current);
  }, [view, at]);
  if (!q) return null;
  const e = q.explanation;
  const yours = answer ? (e.whyYourPickFeltRight[answer.chosen] ?? []) : [];
  // The verdict's box: what the server said, then the note's own reasons (none for a wrong pick, until "Why?").
  const result =
    view === 'right' ? { box: { backgroundColor: t.tealTint, borderColor: t.tealLine }, says: VERDICT.right(q, answer), body: [e.whyRight], quiet: false }
    : view === 'wrong' ? { box: { backgroundColor: t.panel, borderColor: t.panel }, says: VERDICT.wrong, body: [[{ text: VERDICT.wrongNext }]], quiet: true }
    : view === 'why' ? { box: { backgroundColor: t.surface, borderColor: t.border }, says: VERDICT.why(q, answer), body: [yours, e.whyRight].filter((p) => p.length > 0), quiet: false }
    : null;
  return (
    <View style={styles.turn}>
      <RxSaid text={check.said} />
      <View style={[styles.card, { borderColor: t.border, backgroundColor: t.surface }]}>
        <View style={styles.head}>
          <RxMark size={24} tint={t.teal} onTint={t.onAccent} />
          <Text ref={head} {...TAKES_FOCUS} style={[styles.label, NO_RING, { color: t.muted }]}>
            <Text style={[styles.name, { color: t.ink }]}>Check me</Text> · from your note, on the line you asked about
          </Text>
        </View>
        <QuestionStem spans={q.stem} />
        <ChoiceList options={q.options} stateOf={(k) => checkOption(view, k, answer, picked, q.correct)} onPick={view === 'open' ? (key) => setPick({ tries: check.tries, key }) : undefined} />
        {view === 'open' && picked ? <ConfidenceButtons key={check.tries} onAnswer={(c) => checks.pick(check, picked, c)} /> : null}
        {view === 'sending' ? <Text style={[styles.note, { color: t.muted }]}>Checking your answer…</Text> : null}
        {view === 'failed' ? <SendProblem onRetry={() => checks.retry(check)} gone={answer?.gone} /> : null}
        {result ? (
          <View ref={outcome} style={styles.outcome}>
            <View style={[styles.result, result.box]}>
              <Text ref={verdict} {...TAKES_FOCUS} accessibilityLiveRegion="polite" style={[styles.verdict, NO_RING, { color: t.ink }]}>{result.says}</Text>
              <View style={styles.reasons}>
                {result.body.map((p, i) => (
                  <Rich key={i} spans={p} style={[styles.para, { color: result.quiet ? t.muted : t.body }]} />
                ))}
              </View>
            </View>
            {view === 'wrong' ? (
              <View style={styles.row}>
                <Button size="md" variant="secondary" label="Why?" accessibilityLabel="Why? See the answer and the reason" onPress={() => checks.why(check)} colors={readerQuietButtons(t)} style={styles.one} />
                <Button size="md" label="Try again" onPress={() => checks.again(check)} colors={readerButtons(t)} style={styles.one} />
              </View>
            ) : null}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  turn: { gap: 14 },
  card: { borderWidth: 1, borderRadius: radius.xl - 2, paddingVertical: 14, paddingHorizontal: 16, gap: 10 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  label: { flex: 1, fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line },
  name: { fontFamily: font.uiSemibold },
  note: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  outcome: { gap: 10 },
  result: { borderWidth: 1, borderRadius: radius.md, paddingVertical: 10, paddingHorizontal: 12, gap: 4 },
  reasons: { gap: 8 },
  verdict: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: 22 },
  para: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: 22 },
  row: { flexDirection: 'row', gap: 8 },
  one: { flex: 1 },
});
