import { font, touchTarget, type } from '@skillrx/tokens';
import { READER_BAR, useReaderContents, useReaderLayout, useReaderMoved } from '@skillrx/ui';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from './theme';

interface Props {
  title: string;
  minutesLeft: number;
  /** 0–1: how far through the note's blocks. */
  progress: number;
  onClose: () => void;
  onTheme: () => void;
}

/** The time slot's width: "14 min left" in tabular figures, so the title never re-truncates as the minutes change (A21). */
const TIME_SLOT = 76;

/**
 * The reader's top bar (boards "Warm-up", "Taster", "Reader, tablet"), one bar on every size: close, the topic's title
 * over the progress line, the note's time left, and Aa. On tablet and web the title and bar span the reading column
 * (from the layout seam), with the time at the column's right edge. The slot always holds the note's time; free
 * reading is the banner's (A22). It never tucks away: close and Aa stay one tap away while reading.
 */
export function ReaderTopBar({ title, minutesLeft, progress, onClose, onTheme }: Props) {
  const t = useReaderTheme();
  const { layoutClass, barLeft, barWidth } = useReaderLayout();
  const phone = layoutClass === 'phone';
  // A tablet held upright (ADR-0013): Contents opens the section list as a drawer, beside Aa.
  const contents = useReaderContents();
  const fill = { width: `${Math.round(Math.min(1, Math.max(0.02, progress)) * 100)}%` as const, backgroundColor: t.teal };
  // The title follows the note's column, and moves with it when a panel opens or closes (the reader's one movement).
  const left = useReaderMoved(barLeft);
  const width = useReaderMoved(barWidth);
  const column = phone ? null : { position: 'absolute' as const, top: 0, bottom: 0, justifyContent: 'center' as const, left, width };
  return (
    <View
      style={[styles.bar, phone ? styles.barPhone : styles.barWide, { borderBottomColor: t.bar }]}
      accessibilityLabel={`${title}, about ${minutesLeft} minutes left`}
    >
      <Pressable accessibilityRole="button" accessibilityLabel="Close topic" onPress={onClose} style={styles.icon}>
        <Text style={[styles.x, { color: t.ink }]}>✕</Text>
      </Pressable>
      <Animated.View style={[styles.where, column]}>
        <View style={styles.line}>
          <Text numberOfLines={1} style={[styles.title, { color: t.secondary }]}>{title}</Text>
          <Text style={[styles.meta, { color: t.muted }]}>{`${minutesLeft} min left`}</Text>
        </View>
        <View style={[styles.track, { backgroundColor: t.track }]}><View style={[styles.track, fill]} /></View>
      </Animated.View>
      {phone ? null : <View style={styles.flex} />}
      {contents ? (
        <Pressable ref={contents.anchor} accessibilityRole="button" accessibilityLabel="Contents" aria-expanded={contents.expanded} {...(Platform.OS === 'web' ? { 'aria-haspopup': 'dialog' as const } : null)} onPress={contents.open} style={styles.icon}>
          <View style={styles.list}>
            {[16, 16, 11].map((w, i) => (
              <View key={i} style={[styles.listBar, { width: w, backgroundColor: t.ink }]} />
            ))}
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
  title: { flex: 1, fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  flex: { flex: 1 },
  meta: { width: TIME_SLOT, textAlign: 'right', fontVariant: ['tabular-nums'], fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  track: { height: 3, borderRadius: 2 },
  list: { gap: 4, alignItems: 'flex-start' },
  listBar: { height: 2, borderRadius: 1 },
});
