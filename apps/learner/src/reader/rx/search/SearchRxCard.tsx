import type { RxSource } from '@skillrx/contracts';
import { color, font, radius, readerTheme, space, type } from '@skillrx/tokens';
import { announceProps, RxMark, Skeleton } from '@skillrx/ui';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Marked } from '../../../library/book/Marked';
import { ReaderThemeContext } from '../../theme';
import { RxSourceChip } from '../RxSourceChip';
import { cardText, SEARCH_RX, searchSpoken, wordMarks } from './searchThread';
import type { SearchRx } from './useSearchRx';

const SOURCES_THEME = readerTheme.white;
const WEB = Platform.OS === 'web';
/** Read, not seen: it takes no room and no pointer. */
const UNSEEN = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0, pointerEvents: 'none' } as const;

/**
 * The short answer's slot in Search's results (board AskSearchTap, D-76): the row "Ask Rx about “…”", which Rx answers
 * only on a tap; then Rx reading her notes; then the short answer itself, her words marked, and the sections it used.
 * If Rx could not answer, the row stays with a line under it; with the day's answers used, a line in place of the row.
 * Searching is never limited. The card's words are the first turn of Ask Rx, word for word. `announce`: Rx was asked
 * for this search before Search opened ("Ask Rx about …" in the Library's Find), so the slot speaks and takes the
 * keyboard as if she had tapped its row, once: `onAnnounced` tells Search it is spent.
 */
export function SearchRxCard({ rx, online, onSource, announce = false, onAnnounced }: { rx: SearchRx; online: boolean; onSource: (s: RxSource) => void; announce?: boolean; onAnnounced?: () => void }) {
  // What a screen reader is told as the slot moves on after her tap (reading, the answer's lead, why there is none),
  // and where the keyboard waits: on the slot, as the row she pressed gives way to the card.
  const first = rx.thread.turns[0];
  const said = first ? searchSpoken({ ...rx.thread, turns: [first] }, first.startedAt) : '';
  const slot = useRef<ComponentRef<typeof View>>(null);
  // Only after her tap on this search: opening Search or coming back to it says nothing.
  const [tappedFor, setTappedFor] = useState<string | null>(null);
  const tapped = tappedFor === rx.thread.query;
  useEffect(() => {
    if (tapped && !WEB && said) AccessibilityInfo.announceForAccessibility(said);
  }, [said, tapped]);
  const query = rx.thread.query;
  useEffect(() => {
    if (!announce || !query) return;
    setTappedFor(query);
    if (WEB) setTimeout(() => (slot.current as unknown as { focus?: () => void } | null)?.focus?.(), 0);
    onAnnounced?.();
  }, [announce, query, onAnnounced]);
  if (rx.row === 'none') return null;
  const press = () => {
    rx.start();
    setTappedFor(rx.thread.query);
    if (WEB) setTimeout(() => (slot.current as unknown as { focus?: () => void } | null)?.focus?.(), 0);
  };
  return (
    <View ref={slot} tabIndex={WEB ? -1 : undefined} style={WEB ? styles.noRing : null}>
      {WEB ? <Text style={UNSEEN} {...announceProps('status', true)}>{tapped ? said : ''}</Text> : null}
      <SlotBody rx={rx} online={online} onSource={onSource} onPress={press} />
    </View>
  );
}

function SlotBody({ rx, online, onSource, onPress }: { rx: SearchRx; online: boolean; onSource: (s: RxSource) => void; onPress: () => void }) {
  const first = rx.thread.turns[0]?.ask;
  if (rx.row === 'spent') return <Text style={styles.line}>{SEARCH_RX.spent}</Text>;
  if (rx.row === 'ask' || rx.row === 'failed')
    return (
      <View style={styles.slot}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={SEARCH_RX.ask(rx.thread.query)}
          accessibilityHint={!online ? 'Rx needs the network.' : rx.row === 'failed' ? SEARCH_RX.failed : 'Rx sums up what your notes say, and names each section it used.'}
          disabled={!online}
          onPress={onPress}
          style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed, !online && styles.off]}
        >
          <RxMark size={28} state="idle" tint={color.teal} onTint={color.onAccent} />
          <Text numberOfLines={1} style={styles.ask}>
            {SEARCH_RX.ask(rx.thread.query)}
          </Text>
          <View style={styles.chevron} aria-hidden>
            <View style={styles.corner} />
          </View>
        </Pressable>
        {rx.row === 'failed' ? (
          <Text style={styles.line} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {SEARCH_RX.failed}
          </Text>
        ) : null}
      </View>
    );
  if (rx.row === 'reading')
    return (
      <View style={[styles.card, styles.answer]}>
        <RxMark size={28} state="reading" tint={color.teal} onTint={color.onAccent} />
        <View style={styles.words}>
          <Text style={styles.reading}>{SEARCH_RX.reading}</Text>
          <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <Skeleton label={SEARCH_RX.reading} bones={[{ h: 10, w: '90%', r: 5 }, { h: 10, w: '60%', r: 5 }]} gap={space.sm} />
          </View>
        </View>
      </View>
    );
  const text = first?.answer ? cardText(first.answer) : first?.notInNote ? [first.notInNote.missing, first.notInNote.says].filter(Boolean).join(' ') : '';
  const sources = first?.answer?.sources ?? first?.notInNote?.sources ?? [];
  return (
    <View style={[styles.card, styles.answer]}>
      <RxMark size={28} state="idle" tint={color.teal} onTint={color.onAccent} />
      <View style={styles.words}>
        <Marked text={text} marks={wordMarks(text, rx.thread.query)} style={styles.text} />
        {sources.length > 0 ? (
          <ReaderThemeContext.Provider value={SOURCES_THEME}>
            <View style={styles.chips}>
              {sources.map((s, i) => (
                <RxSourceChip key={`${s.topic.slug}|${s.block}|${i}`} source={s} onGo={onSource} />
              ))}
            </View>
          </ReaderThemeContext.Provider>
        ) : null}
        {sources.length > 0 ? <Text style={styles.only}>{SEARCH_RX.only}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  noRing: { outlineStyle: 'none' } as object,
  slot: { gap: space.sm },
  card: { borderRadius: radius.lg, borderWidth: 1, borderColor: color.border, backgroundColor: color.surface },
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md },
  answer: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md, padding: space.lg },
  pressed: { opacity: 0.7 },
  off: { opacity: 0.5 },
  ask: { flex: 1, minWidth: 0, fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line, color: color.tealText },
  chevron: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  corner: { width: 8, height: 8, marginLeft: -4, borderTopWidth: 1.6, borderRightWidth: 1.6, borderColor: color.tealText, transform: [{ rotate: '45deg' }] },
  words: { flex: 1, minWidth: 0, gap: space.sm },
  reading: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  text: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  chips: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  only: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
  line: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.textSecondary },
});
