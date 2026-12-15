import { font, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../reader/theme';
import { minutesLeftOf } from './model';
import { pillLine } from './stopWord';
import { usePillWord, type PillPlace } from './usePillWord';

/**
 * The meter in the reader (board "Last 5 free minutes"): a quiet, neutral pill under the top bar, only in the last
 * free minutes. Never amber; it promises the doctor they finish the block they are in, named by its word (`stopWord`; only
 * this pill follows the voice, so the note does not draw again at each block).
 */
export function MeterPill({ remainingSeconds, place }: { remainingSeconds: number; place: PillPlace }) {
  const t = useReaderTheme();
  const min = minutesLeftOf(remainingSeconds);
  const label = pillLine(min, usePillWord(place));
  return (
    <View style={[styles.wrap, { backgroundColor: t.page }]} pointerEvents="none">
      <View accessibilityRole="text" accessibilityLiveRegion="polite" accessibilityLabel={label} style={[styles.pill, { backgroundColor: t.meter }]}>
        <View style={[styles.dot, { backgroundColor: t.muted }]} />
        <Text style={[styles.text, { color: t.secondary }]}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingTop: 10, paddingBottom: 4, paddingHorizontal: 16 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 18, maxWidth: '100%' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  text: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, flexShrink: 1 },
});
