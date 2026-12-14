import type { RxSource } from '@skillrx/contracts';
import { font, radius, readerTheme, type } from '@skillrx/tokens';
import { Button, StatusStrip, useSheetLayout } from '@skillrx/ui';
import { useEffect, useRef, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ReaderThemeContext, readerQuietButtons } from '../../theme';
import { AskNext } from '../AskNext';
import { pending } from '../conversation';
import { RxComposer } from '../RxComposer';
import { RxHeader } from '../RxHeader';
import { useTicker } from '../useTicker';
import { searchComposerOf, searchHeaderLine, searchSpoken, searchViewOf } from './searchThread';
import { SearchRxTurn } from './SearchRxTurn';
import type { SearchRx } from './useSearchRx';

const WEB = Platform.OS === 'web';
/** The app's light surface, not the reader's paper (rule 6): white, a table's head row grey. */
const T = readerTheme.white;
/** The pane's side padding (board AskSearchAnswerWeb) and the reading measure its turns keep (rule 4). */
const PAD = 32;
const MEASURE = 640;
const TURN_GAP = 16;
/** Search finds the pane by this, for its Esc (rule 21). */
export const SEARCH_RX_ID = 'ask-rx-search';

export interface SearchAskRxProps {
  /** In the sheet over Search (a phone, a tablet held upright: `SearchAskRxSheet`), or in Search's second pane. */
  frame: 'sheet' | 'pane';
  rx: SearchRx;
  online: boolean;
  /** A chip: that note opens at that section in the ordinary reader; Back returns here with the thread as it was. */
  onSource: (s: RxSource) => void;
  /** ✕ (and Esc in the field): the sheet closes, or the pane shows the preview again. The thread is kept (rule 19). */
  onClose: () => void;
}

/**
 * Ask Rx opened from Search, with no note behind it (boards AskSearchOpen*, AskSearchAnswer*, AskSearchStates; D-76).
 * The reader's own parts in a new frame: the header, the thread (Search's short answer first, under "From your
 * search"), and under it Stop while Rx reads, or Rx's two "Ask next" questions and the composer. No quote, no
 * openers, no marks, no checks. It decides nothing: the server answers and counts.
 */
export function SearchAskRx({ frame, rx, online, onSource, onClose }: SearchAskRxProps) {
  const gutter = useSheetLayout().gutter;
  const c = rx.thread;
  const last = c.turns[c.turns.length - 1];
  const reading = pending(last);
  const now = useTicker(reading);
  const composer = searchComposerOf(c, online);
  const answer = last && searchViewOf(last) === 'answer' ? last.ask!.answer : null;
  const sheet = frame === 'sheet';
  const edge = { borderColor: T.sheetBorder };

  // A new turn, and then its answer, are brought to the top of the thread: the question first, never its end (rule 18).
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const lastTop = useRef(0);
  const lastView = last ? searchViewOf(last) : null;
  const lastId = last?.askId;
  const firstId = c.turns[0]?.askId;
  useEffect(() => {
    // The short answer is where the thread starts: it is already at the top.
    if (!lastId || lastId === firstId) return;
    const id = setTimeout(() => scroller.current?.scrollTo({ y: Math.max(0, lastTop.current - TURN_GAP), animated: true }), 60);
    return () => clearTimeout(id);
  }, [lastId, lastView, firstId]);

  return (
    <ReaderThemeContext.Provider value={T}>
      <KeyboardAvoidingView nativeID={sheet ? undefined : SEARCH_RX_ID} behavior={WEB || sheet ? undefined : 'padding'} style={[styles.fills, sheet ? null : [styles.pane, edge]]}>
        <View style={sheet ? styles.headSheet : [styles.head, edge]}>
          <RxHeader line={searchHeaderLine(c, now)} spoken={searchSpoken(c, now)} reading={reading} onClose={onClose} />
        </View>
        <ScrollView ref={scroller} style={styles.fills} keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.body, sheet ? null : styles.bodyPane]}>
          {online ? null : (
            <View style={styles.offline}>
              <StatusStrip text="You’re offline. What you typed is kept." colors={{ tint: T.amberTint, dot: T.amber, text: T.amberText }} />
              <Text style={[styles.quiet, { color: T.muted }]}>Rx needs the network.</Text>
            </View>
          )}
          {c.turns.map((turn, i) => (
            <View key={turn.askId} style={sheet ? null : styles.measure} onLayout={turn === last ? (e) => (lastTop.current = e.nativeEvent.layout.y) : undefined}>
              <SearchRxTurn turn={turn} view={searchViewOf(turn)} first={i === 0} last={turn === last} now={now} onSource={onSource} onRetry={rx.retry} onReport={() => rx.report(turn.askId)} />
            </View>
          ))}
        </ScrollView>
        <View style={[styles.foot, edge, sheet ? { marginHorizontal: -gutter, paddingHorizontal: gutter } : styles.footPane]}>
          {reading ? (
            <Button variant="secondary" size="md" label="Stop" accessibilityLabel="Stop: Rx stops reading" onPress={rx.stop} colors={readerQuietButtons(T)} />
          ) : (
            <>
              {answer && answer.askNext.length > 0 ? <AskNext questions={answer.askNext} disabled={composer.disabled} onAsk={rx.ask} /> : null}
              <RxComposer state={composer} autoFocus={WEB && !sheet} onChange={rx.setDraft} onSend={() => rx.ask(composer.value)} onEscape={onClose} />
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </ReaderThemeContext.Provider>
  );
}

const styles = StyleSheet.create({
  // As tall as the thread, and taller where the frame is (a phone's high sheet, the pane): the foot then sits at the bottom.
  fills: { flexGrow: 1, flexShrink: 1, minHeight: 0 },
  pane: { flex: 1, borderWidth: 1, borderRadius: radius.xxl, overflow: 'hidden', backgroundColor: T.sheet },
  headSheet: { paddingBottom: 12 },
  head: { paddingTop: 16, paddingBottom: 14, paddingLeft: PAD, paddingRight: PAD - 12, borderBottomWidth: 1 },
  body: { paddingTop: 16, paddingBottom: 16, gap: 14 },
  bodyPane: { paddingHorizontal: PAD, paddingTop: 20 },
  measure: { width: '100%', maxWidth: MEASURE },
  offline: { gap: 8 },
  quiet: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: 19 },
  foot: { paddingTop: 12, borderTopWidth: 1, gap: 10 },
  footPane: { paddingHorizontal: PAD, paddingBottom: 20 },
});
