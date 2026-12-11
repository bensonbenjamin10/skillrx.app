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
  onClose: () => void;
  onTheme: () => void;
}

/**
 * The reader's top bar (boards "Warm-up", "Taster", "Reader, tablet"), one bar on every size: close, the topic's title
 * over the progress line, the time left, and Aa. It never tucks away: close and Aa stay one tap away while reading.
 */
export function ReaderTopBar({ title, minutesLeft, freeUsedUp = false, progress, onClose, onTheme }: Props) {
  const t = useReaderTheme();
  const { layoutClass } = useReaderLayout();
  const phone = layoutClass === 'phone';
  const fill = { width: `${Math.round(Math.min(1, Math.max(0.02, progress)) * 100)}%` as const, backgroundColor: t.teal };
  const left = freeUsedUp ? '0 min free left' : `${minutesLeft} min left`;
  return (
    <View
      style={[styles.bar, phone ? styles.barPhone : styles.barWide, { borderBottomColor: t.bar }]}
      accessibilityLabel={freeUsedUp ? `${title}, no free reading time left today` : `${title}, about ${minutesLeft} minutes left`}
    >
      <Pressable accessibilityRole="button" accessibilityLabel="Close topic" onPress={onClose} style={styles.icon}>
        <Text style={[styles.x, { color: t.ink }]}>✕</Text>
      </Pressable>
      <View style={[styles.where, !phone && styles.whereWide]}>
        <View style={styles.line}>
          <Text numberOfLines={1} style={[styles.title, { color: t.secondary }]}>{title}</Text>
          <Text style={[styles.meta, { color: t.muted }]}>{left}</Text>
        </View>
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
  barPhone: { paddingTop: 4, paddingBottom: 8, paddingHorizontal: 8 },
  barWide: { height: 64, paddingHorizontal: 20, gap: 12 },
  icon: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  x: { fontFamily: font.ui, fontSize: type.lead.size },
  aa: { fontFamily: font.heading, fontSize: type.body.size },
  where: { flex: 1, gap: 6 },
  whereWide: { maxWidth: 560 },
  line: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  title: { flex: 1, fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  flex: { flex: 1 },
  meta: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  track: { height: 3, borderRadius: 2 },
});
