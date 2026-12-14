import type { RxSource } from '@skillrx/contracts';
import { color, font, radius, readerTheme, space, type } from '@skillrx/tokens';
import { RxMark, Skeleton } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Marked } from '../../../library/book/Marked';
import { ReaderThemeContext } from '../../theme';
import { RxSourceChip } from '../RxSourceChip';
import { cardText, SEARCH_RX, wordMarks } from './searchThread';
import type { SearchRx } from './useSearchRx';

const SOURCES_THEME = readerTheme.white;

/**
 * The short answer's slot in Search's results (board AskSearchTap, D-76): the row "Ask Rx about “…”", which Rx answers
 * only on a tap; then Rx reading her notes; then the short answer itself, her words marked, and the sections it used.
 * If Rx could not answer, the row stays with a line under it; with the day's answers used, a line in place of the row.
 * Searching is never limited. The card's words are the first turn of Ask Rx, word for word.
 */
export function SearchRxCard({ rx, online, onSource }: { rx: SearchRx; online: boolean; onSource: (s: RxSource) => void }) {
  const first = rx.thread.turns[0]?.ask;
  if (rx.row === 'spent') return <Text style={styles.line}>{SEARCH_RX.spent}</Text>;
  if (rx.row === 'ask' || rx.row === 'failed')
    return (
      <View style={styles.slot}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={SEARCH_RX.ask(rx.thread.query)}
          accessibilityHint={online ? 'Rx sums up what your notes say, and names each section it used.' : 'Rx needs the network.'}
          disabled={!online}
          onPress={rx.start}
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
        {rx.row === 'failed' ? <Text style={styles.line}>{SEARCH_RX.failed}</Text> : null}
      </View>
    );
  if (rx.row === 'reading')
    return (
      <View style={[styles.card, styles.answer]}>
        <RxMark size={28} state="reading" tint={color.teal} onTint={color.onAccent} />
        <View style={styles.words}>
          <Text style={styles.reading}>{SEARCH_RX.reading}</Text>
          <Skeleton label={SEARCH_RX.reading} bones={[{ h: 10, w: '90%', r: 5 }, { h: 10, w: '60%', r: 5 }]} gap={space.sm} />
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
