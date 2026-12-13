import type { RxMark, RxSource } from '@skillrx/contracts';
import { font, radius, type } from '@skillrx/tokens';
import { Button, StatusStrip, useSheetLayout } from '@skillrx/ui';
import { useCallback, useEffect, useRef, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { readerButtons, readerQuietButtons, useReaderTheme } from '../theme';
import type { ViewNode } from '../useReaderActions';
import { answered, composerOf, headerLine, pending, SAYS, spokenLine, viewOf, type Conversation, type Turn } from './conversation';
import { endsWithTurn, itemsOf } from './checks';
import { focusIn } from './domSelection';
import { RxCheck } from './RxCheck';
import { RxComposer } from './RxComposer';
import { RxHeader } from './RxHeader';
import { RxOpeners } from './RxOpeners';
import { RxQuote } from './RxQuote';
import { RxTurn } from './RxTurn';
import type { MediaStep } from './showMe';
import type { RxChecks } from './useRxChecks';
import { useTicker } from './useTicker';

const WEB = Platform.OS === 'web';
/** Side padding by frame: the sheet has its own; the panel 20 and the docked card 24, as their boards. */
const PAD = { sheet: 0, panel: 20, dock: 24 } as const;
/** The clear space kept above a turn brought to the top of the conversation. */
const TURN_GAP = 16;
/** Above a verdict brought into view: room for the option row over it. */
const ABOVE_VERDICT = 72;
type Box = { top: number; height: number } | null;
const boxOf = (node: ViewNode | null): Promise<Box> =>
  new Promise((resolve) => (node?.measureInWindow ? node.measureInWindow((_x, y, w, h) => resolve(w === 0 && h === 0 ? null : { top: y, height: h })) : resolve(null)));
/** The web finds the open panel or card by this, for Esc (`domSelection.ts`). */
export const ASK_RX_ID = 'ask-rx';
/** The surface takes the keyboard only by script, and shows no ring for it. */
const NO_RING = { outlineStyle: 'none' } as object;

export interface AskRxProps {
  /** Where it is drawn (the layout seam's `rx`): in the one Sheet, as the side panel, or as the card docked under the note. */
  frame: 'sheet' | 'panel' | 'dock';
  convo: Conversation;
  /** The version of the note on screen: an answer from another version shows as "the note changed". */
  version: number;
  online: boolean;
  onDraft: (text: string) => void;
  onAsk: (question: string) => void;
  onStop: () => void;
  onRetry: () => void;
  onReport: (askId: string) => void;
  /** The marks of a turn's answer that can be drawn in the note as it is shown. */
  marksOf: (turn: Turn) => readonly RxMark[];
  /** The picture label or video part of a turn's answer that the note, as shown, can show. */
  mediaOf: (turn: Turn) => MediaStep | null;
  /** The turn whose video part was started in the note. */
  played: string | null;
  /** "Play in your note": that turn's video part plays in the note's own player. */
  onPlay: (askId: string) => void;
  /** "Show me", or a tapped number of that turn's answer. */
  onShow: (askId: string, n?: number) => void;
  onSource: (s: RxSource, askId: string) => void;
  /** "Check me": the note's own questions, opened in the conversation. */
  checks: RxChecks;
  onReload: () => void;
  onClose: () => void;
}

/**
 * Ask Rx about a selected line (boards Rx2SuggestPhone, Rx2ReadingPhone, Rx2AnswerPhone, Rx2AnswerTablet,
 * Rx2AnswerPortrait, Rx2States, Rx2CheckPhone): the header, the conversation (Rx's turns, and the note's questions
 * the doctor asked to be checked on), and under it either Stop while Rx reads or the composer with Rx's two "Ask next"
 * questions. One surface in three frames. It decides nothing: the server answers, grades and counts.
 */
export function AskRx({ frame, convo, version, online, onDraft, onAsk, onStop, onRetry, onReport, marksOf, mediaOf, played, onPlay, onShow, onSource, checks, onReload, onClose }: AskRxProps) {
  const t = useReaderTheme();
  const gutter = useSheetLayout().gutter;
  const last = convo.turns[convo.turns.length - 1];
  const reading = pending(last);
  const now = useTicker(reading);
  const lastView = last ? viewOf(last, version) : null;
  const composer = composerOf(convo, version, online);
  const items = itemsOf(convo);
  const newest = items[items.length - 1];
  // "Ask next" follows Rx's answer; once a check has been opened after it, the conversation has moved on.
  const answer = lastView === 'answer' && endsWithTurn(convo) ? last!.ask!.answer : null;
  const begun = convo.turns.some(answered) || convo.checks.length > 0;
  const fresh = items.length === 0;
  const opening = checks.can(convo.check) ? convo.check : null;
  const spent = <Text style={[styles.spent, { color: t.secondary }]}>{SAYS.limit}</Text>;
  const pad = frame === 'sheet' ? gutter : PAD[frame];
  const edge = { borderColor: t.sheetBorder };

  // A new turn, and then its answer, are brought to the top of the conversation: the question first, never its end.
  // A check that was opened is brought there the same way.
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const lastTop = useRef(0);
  const newestId = newest?.id;
  const newestView = newest?.kind === 'turn' ? lastView : null;
  useEffect(() => {
    if (!newestId) return;
    const id = setTimeout(() => scroller.current?.scrollTo({ y: Math.max(0, lastTop.current - TURN_GAP), animated: true }), 60);
    return () => clearTimeout(id);
  }, [newestId, newestView]);

  // A check's verdict landed: if it, or what can be done next, is out of sight, it is brought up under the option
  // above it, so as much of the reason as fits can be read without a scroll.
  const scrolled = useRef(0);
  const showVerdict = useCallback((outcome: ViewNode) => {
    const id = setTimeout(() => {
      void Promise.all([boxOf(scroller.current as unknown as ViewNode), boxOf(outcome)]).then(([frame, box]) => {
        if (!frame || !box) return;
        const hidden = box.top < frame.top || box.top + box.height > frame.top + frame.height;
        if (hidden) scroller.current?.scrollTo({ y: Math.max(0, scrolled.current + box.top - frame.top - ABOVE_VERDICT), animated: true });
      });
    }, 60);
    return () => clearTimeout(id);
  }, []);

  // Beside the note on the web: while Rx reads the field is away, so the keyboard is put on Ask Rx itself (Esc, Tab to Stop).
  const beside = WEB && frame !== 'sheet';
  useEffect(() => {
    if (beside && reading) focusIn(ASK_RX_ID);
  }, [beside, reading]);

  return (
    <KeyboardAvoidingView
      nativeID={frame === 'sheet' ? undefined : ASK_RX_ID}
      tabIndex={beside ? -1 : undefined}
      behavior={WEB || frame === 'sheet' ? undefined : 'padding'}
      style={[frame === 'panel' ? styles.panel : styles.shrinks, frame === 'dock' ? [styles.dock, edge] : null, frame === 'sheet' ? null : { backgroundColor: t.sheet }, beside ? NO_RING : null]}
    >
      <View style={[frame === 'sheet' ? styles.headSheet : [styles.head, edge, { paddingLeft: pad, paddingRight: pad - 12 }]]}>
        <RxHeader line={headerLine(convo, now, frame !== 'panel' && last ? marksOf(last).length : 0)} spoken={spokenLine(convo, version, now)} reading={reading} onClose={onClose} />
      </View>
      <ScrollView ref={scroller} style={styles.shrinks} keyboardShouldPersistTaps="handled" scrollEventThrottle={32} onScroll={(e) => (scrolled.current = e.nativeEvent.contentOffset.y)} contentContainerStyle={[styles.body, { paddingHorizontal: frame === 'sheet' ? 0 : pad }]}>
        {online ? null : (
          <View style={styles.offline}>
            <StatusStrip text="You’re offline. What you typed is kept." colors={{ tint: t.amberTint, dot: t.amber, text: t.amberText }} />
            <Text style={[styles.quiet, { color: t.muted }]}>Rx needs the network.</Text>
          </View>
        )}
        {begun ? null : <RxQuote quote={convo.picked.quote} />}
        {convo.spent && fresh ? spent : null}
        {fresh && (!convo.spent || opening) ? (
          <RxOpeners openers={convo.spent ? [] : convo.openers} disabled={!online} onAsk={onAsk} onCheck={opening ? () => checks.start(opening, null) : undefined} />
        ) : null}
        {items.map((item) => {
          const turn = item.kind === 'turn' ? item.turn : null;
          const offer = turn && checks.can(turn.ask?.check) ? turn.ask.check : null;
          return (
            <View key={item.id} onLayout={item === newest ? (e) => (lastTop.current = e.nativeEvent.layout.y) : undefined}>
              {turn ? (
                <RxTurn
                  turn={turn}
                  view={viewOf(turn, version)}
                  last={turn === last}
                  now={now}
                  wide={frame !== 'sheet'}
                  marks={marksOf(turn).map((m) => m.n)}
                  media={{ step: mediaOf(turn), card: frame === 'sheet', cued: played === turn.askId, onPlay: () => onPlay(turn.askId) }}
                  onShow={(n) => onShow(turn.askId, n)}
                  onCheck={offer ? () => checks.start(offer, turn.askId) : undefined}
                  onSource={(s) => onSource(s, turn.askId)}
                  onRetry={onRetry}
                  onReload={onReload}
                  onReport={() => onReport(turn.askId)}
                />
              ) : item.kind === 'check' ? (
                <RxCheck check={item.check} checks={checks} onVerdict={showVerdict} />
              ) : null}
            </View>
          );
        })}
        {/* The day's answers are used and only a check is open: the composer is off, and this says why. */}
        {convo.spent && !fresh && convo.turns.length === 0 ? spent : null}
      </ScrollView>
      <View style={[styles.foot, edge, frame === 'sheet' ? { marginHorizontal: -gutter, paddingHorizontal: gutter } : { paddingHorizontal: pad, paddingBottom: 20 }]}>
        {reading ? (
          <Button variant="secondary" size="md" label="Stop" accessibilityLabel="Stop: Rx stops reading" onPress={onStop} colors={readerQuietButtons(t)} />
        ) : (
          <>
            {answer && answer.askNext.length > 0 ? (
              <View style={styles.next}>
                <Text style={[styles.nextLabel, { color: t.muted }]}>Ask next</Text>
                {answer.askNext.map((q) => (
                  <Button key={q} variant="chip" label={q} disabled={composer.disabled} onPress={() => onAsk(q)} colors={readerButtons(t)} style={styles.chip} />
                ))}
              </View>
            ) : null}
            <RxComposer state={composer} autoFocus={WEB && frame !== 'sheet'} onChange={onDraft} onSend={() => onAsk(composer.value)} onEscape={onClose} />
          </>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1 },
  shrinks: { flexShrink: 1, minHeight: 0 },
  dock: {
    borderWidth: 1,
    borderRadius: radius.sheet,
    overflow: 'hidden',
    shadowColor: '#0F1B2D',
    shadowOpacity: 0.14,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  headSheet: { paddingBottom: 12 },
  head: { paddingTop: 12, paddingBottom: 10, borderBottomWidth: 1 },
  body: { paddingTop: 16, paddingBottom: 16, gap: 14 },
  offline: { gap: 8 },
  quiet: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: 19 },
  spent: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: 22 },
  foot: { paddingTop: 12, borderTopWidth: 1, gap: 10 },
  next: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  nextLabel: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line },
  chip: { maxWidth: '100%' },
});
