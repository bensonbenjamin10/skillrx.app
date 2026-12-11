import { font, touchTarget, type } from '@skillrx/tokens';
import { useReaderLayout } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from './theme';

interface Props {
  title: string;
  minutesLeft: number;
  /** Today's free reading is used up (board "Limit"): the bar says "0 min free left" instead of the topic's time. */
  freeUsedUp?: boolean;
  /** 0–1: how far through the note's blocks. */
  progress: number;
  /** Phones tuck the bar away while reading down (board "Taster"); it comes back on the way up. */
  tucked: boolean;
  onClose: () => void;
  onTheme: () => void;
}

/** The reader's top bar (boards "Warm-up", "Taster", "Reader, tablet"): close, where you are, time left, Aa. */
export function ReaderTopBar({ title, minutesLeft, freeUsedUp = false, progress, tucked, onClose, onTheme }: Props) {
  const t = useReaderTheme();
  const { layoutClass } = useReaderLayout();
  const phone = layoutClass === 'phone';
  const fill = { width: `${Math.round(Math.min(1, Math.max(0.02, progress)) * 100)}%` as const, backgroundColor: t.teal };
  const where = freeUsedUp ? `${title} · 0 min free left` : phone ? `About ${minutesLeft} min` : `${title} · about ${minutesLeft} min left`;
  if (phone && tucked)
    return (
      <View style={[styles.tucked, { backgroundColor: t.page }]} accessibilityLabel={freeUsedUp ? `${title}, no free reading time left today` : `${title}, about ${minutesLeft} minutes left`}>
        <View style={styles.tuckedRow}>
          <Text numberOfLines={1} style={[styles.tuckedTitle, { color: t.secondary }]}>{title}</Text>
          <Text style={[styles.meta, { color: t.muted }]}>{freeUsedUp ? '0 min free left' : `${minutesLeft} min left`}</Text>
        </View>
        <View style={[styles.line, { backgroundColor: t.track }]}><View style={[styles.line, fill]} /></View>
      </View>
    );
  return (
    <View style={[styles.bar, phone ? styles.barPhone : styles.barWide, { borderBottomColor: t.bar }]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Close topic" onPress={onClose} style={styles.icon}>
        <Text style={[styles.x, { color: t.ink }]}>✕</Text>
      </Pressable>
      <View style={[styles.where, !phone && styles.whereWide]}>
        <Text numberOfLines={1} style={[styles.meta, { color: t.muted }]}>{where}</Text>
        <View style={[styles.track, { backgroundColor: t.track }]}><View style={[styles.track, fill]} /></View>
      </View>
      {phone ? null : <View style={styles.flex} />}
      <Pressable accessibilityRole="button" accessibilityLabel="Reading theme" onPress={onTheme} style={styles.icon}>
        <Text style={[styles.aa, { color: t.ink }]}>Aa</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 6, borderBottomWidth: 1 },
  barPhone: { paddingTop: 4, paddingBottom: 8, paddingHorizontal: 12 },
  barWide: { height: 64, paddingHorizontal: 20, gap: 12 },
  icon: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  x: { fontFamily: font.ui, fontSize: type.lead.size },
  aa: { fontFamily: font.heading, fontSize: type.body.size },
  where: { flex: 1, gap: 6 },
  whereWide: { maxWidth: 560 },
  flex: { flex: 1 },
  meta: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  track: { height: 3, borderRadius: 2 },
  tucked: { paddingTop: 6 },
  tuckedRow: { height: 28, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20 },
  tuckedTitle: { flex: 1, fontFamily: font.uiSemibold, fontSize: type.caption.size },
  line: { height: 2 },
});
