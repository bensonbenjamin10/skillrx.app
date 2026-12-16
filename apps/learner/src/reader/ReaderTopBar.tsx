import { font, space, touchTarget, type } from '@skillrx/tokens';
import { READER_BAR, useReaderContents, useReaderLayout, useReaderMoved, type ReaderContentsValue } from '@skillrx/ui';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { ClockGlyph } from '../meter/ClockGlyph';
import { barSlot } from '../meter/limitView';
import { HeadphonesIcon } from './listen/HeadphonesIcon';
import { useReaderTheme } from './theme';

const WEB = Platform.OS === 'web';

interface Props {
  title: string;
  minutesLeft: number;
  /** At the limit (rule 9, D-89): "Back at 4 am" with a clock takes the slot instead of the note's time. Null: not at it. */
  backAt?: string | null;
  /** 0–1: how far through the note's blocks. */
  progress: number;
  onClose: () => void;
  onTheme: () => void;
  /**
   * Listen (boards Listen*, D-50): lit while listening, when the time slot reads "Listening" ("Paused" while Ask Rx, a
   * call or a check holds the voice). Absent: no button.
   */
  listen?: { on: boolean; paused: boolean; onPress: () => void };
}

/**
 * What the Contents button says of itself: where it opens the drawer, that it opens one and whether it is open; where
 * it shows and hides the list beside the note, whether the list is showing (it is lit then).
 */
function contentsState(c: ReaderContentsValue) {
  if (c.kind === 'drawer') return { 'aria-expanded': c.expanded, ...(WEB ? { 'aria-haspopup': 'dialog' as const } : null) };
  return WEB ? { 'aria-pressed': c.expanded } : { accessibilityState: { selected: c.expanded } };
}

/**
 * The time slot (`barSlot`): "14 min left" in tabular figures in a fixed 76, so the title never re-truncates as the
 * minutes change (A21); at the limit "Back at 4 am" and its clock in one fixed width ("Back at 12:30 am" at caption
 * size), so the title and the progress line never change with its words (review L5). It is set once, as the limit arrives.
 */
/**
 * The reader's top bar (boards "Warm-up", "Taster", "Reader, tablet"), one bar on every size: close, the topic's title
 * over the progress line, the note's time left, and Aa. On tablet and web the title and bar span the reading column
 * (from the layout seam), with the time at the column's right edge, and one Contents button beside Aa. The slot holds the note's time; free reading
 * is the banner's (A22), except at the limit, where it reads "Back at 4 am" with a clock (R1-179, rule 9). It never tucks away: close and Aa stay one tap away while reading. Board ReaderBarSizes:
 * the buttons run Listen · Contents · Aa, and the title column stops 12 short of them (the layout seam keeps room for
 * all three); on the phone the time moves to the end of the progress line, so the title keeps the whole first line.
 * Listen starts from the block in view; while listening it is lit and the slot reads "Listening" (or "Paused").
 */
export function ReaderTopBar({ title, minutesLeft, backAt, progress, onClose, onTheme, listen }: Props) {
  const t = useReaderTheme();
  const { layoutClass, barLeft, barWidth } = useReaderLayout();
  const phone = layoutClass === 'phone';
  // The one Contents button, beside Aa (board ReaderLayout, rule 4): it shows and hides the list, or opens it as a drawer.
  const contents = useReaderContents();
  const fill = { width: `${Math.round(Math.min(1, Math.max(0.02, progress)) * 100)}%` as const, backgroundColor: t.teal };
  // The title follows the note's column, and moves with it when a panel opens or closes (the reader's one movement).
  const left = useReaderMoved(barLeft);
  const width = useReaderMoved(barWidth);
  const s = barSlot({ listening: !!listen?.on, paused: !!listen?.paused, backAt: backAt ?? null, minutesLeft });
  const slot = s.clock ? (
    <View style={[styles.back, { width: s.width }]}>
      <ClockGlyph color={t.muted} />
      <Text numberOfLines={1} style={[styles.meta, styles.backText, { color: t.muted }]}>{s.text}</Text>
    </View>
  ) : (
    <Text numberOfLines={1} style={[styles.meta, { width: s.width, color: s.lit ? t.tealText : t.muted }, s.lit && styles.listening]}>{s.text}</Text>
  );
  const track = <View style={[styles.track, phone ? styles.flex : null, { backgroundColor: t.track }]}><View style={[styles.track, fill]} /></View>;
  const column = phone ? null : { position: 'absolute' as const, top: 0, bottom: 0, justifyContent: 'center' as const, left, width };
  return (
    <View
      style={[styles.bar, phone ? styles.barPhone : styles.barWide, { borderBottomColor: t.bar }]}
      accessibilityLabel={backAt ? `${title}, ${backAt}` : `${title}, about ${minutesLeft} minutes left`}
    >
      <Pressable accessibilityRole="button" accessibilityLabel="Close topic" onPress={onClose} style={styles.icon}>
        <Text style={[styles.x, { color: t.ink }]}>✕</Text>
      </Pressable>
      <Animated.View style={[styles.where, column]}>
        <View style={styles.line}>
          <Text numberOfLines={1} style={[styles.title, { color: t.secondary }]}>{title}</Text>
          {phone ? null : slot}
        </View>
        {phone ? (
          <View style={styles.progressLine}>
            {track}
            {slot}
          </View>
        ) : (
          track
        )}
      </Animated.View>
      {phone ? null : <View style={styles.flex} />}
      {listen ? (
        <Pressable accessibilityRole="button" accessibilityLabel={listen.on ? 'Stop listening' : 'Listen from this section'} {...(WEB ? { 'aria-pressed': listen.on } : { accessibilityState: { selected: listen.on } })} onPress={listen.onPress} style={styles.icon}>
          <View style={[styles.lit, listen.on ? { backgroundColor: t.tealTint } : null]}>
            <HeadphonesIcon color={listen.on ? t.tealText : t.ink} />
          </View>
        </Pressable>
      ) : null}
      {contents ? (
        <Pressable ref={contents.anchor} accessibilityRole="button" accessibilityLabel="Contents" {...contentsState(contents)} onPress={contents.open} style={styles.icon}>
          <View style={[styles.lit, contents.kind === 'toggle' && contents.expanded ? { backgroundColor: t.tealTint } : null]}>
            <View style={styles.list}>
              {[16, 16, 11].map((w, i) => (
                <View key={i} style={[styles.listBar, { width: w, backgroundColor: t.ink }]} />
              ))}
            </View>
          </View>
        </Pressable>
      ) : null}
      <Pressable accessibilityRole="button" accessibilityLabel="Reading theme" onPress={onTheme} style={styles.icon}>
        <Text style={[styles.aa, { color: t.ink }]}>Aa</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 6, borderBottomWidth: 1 },
  barPhone: { paddingTop: 4, paddingBottom: 8, paddingHorizontal: 8 },
  barWide: { height: 64, paddingHorizontal: READER_BAR.pad, gap: READER_BAR.gap },
  icon: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  x: { fontFamily: font.ui, fontSize: type.lead.size },
  aa: { fontFamily: font.heading, fontSize: type.body.size },
  where: { flex: 1, gap: 6 },
  line: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  // The phone's second line (board ReaderBarSizes): the progress line, then the time at its end; the title keeps line one.
  progressLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { flex: 1, fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  flex: { flex: 1 },
  meta: { textAlign: 'right', fontVariant: ['tabular-nums'], fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  listening: { fontFamily: font.uiSemibold },
  back: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: space.xs },
  backText: { width: 'auto', flexShrink: 1 },
  track: { height: 3, borderRadius: 2 },
  // Lit while the list is showing beside the note: a 36 disc inside the 44 target.
  lit: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  list: { gap: 4, alignItems: 'flex-start' },
  listBar: { height: 2, borderRadius: 1 },
});
