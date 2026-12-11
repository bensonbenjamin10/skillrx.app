import { color, font, touchTarget } from '@skillrx/tokens';
import type { LayoutClass } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface Props {
  /** "Recall · 3 of 6"; null on the done screen and while loading (the bar stays, so nothing jumps). */
  at: { at: number; of: number; fraction: number } | null;
  /** Today's recall is done: the bar is full. */
  done: boolean;
  layoutClass: LayoutClass;
  onClose: () => void;
}

/**
 * Recall's top bar (boards "Recall", "Recall, web"): close, where the doctor is in today's recall and its bar; the web
 * also lists the keys. Closing loses nothing: every rating is sent (or kept on the device) as it is given.
 */
export function RecallTopBar({ at, done, layoutClass, onClose }: Props) {
  const wide = layoutClass !== 'phone';
  const label = at ? `Recall · ${at.at} of ${at.of}` : 'Recall';
  const fraction = done ? 1 : at ? Math.max(0.02, at.fraction) : 0;
  const fill = { width: `${Math.round(Math.min(1, fraction) * 100)}%` as const };
  // The bar as a progress bar for screen readers: cards rated of the session.
  const value = at ? { max: at.of, now: at.at - 1, text: `Card ${at.at} of ${at.of}` } : { max: 1, now: done ? 1 : 0, text: done ? 'Done' : 'Recall' };
  return (
    <View style={[styles.bar, wide ? styles.barWide : styles.barPhone]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Close recall" onPress={onClose} style={styles.icon}>
        <Text style={styles.x}>✕</Text>
      </Pressable>
      <View style={wide ? styles.whereWide : styles.where}>
        {/* Read politely as it changes: "Recall · 3 of 6" as each card opens. */}
        <Text accessibilityLiveRegion="polite" style={[styles.label, wide && styles.labelWide]}>{label}</Text>
        <View
          role="progressbar"
          aria-label="Today's recall"
          aria-valuemin={0}
          aria-valuemax={value.max}
          aria-valuenow={value.now}
          aria-valuetext={value.text}
          style={[styles.track, wide && styles.trackWide]}
        >
          <View style={[styles.track, styles.fill, fill]} />
        </View>
      </View>
      {layoutClass === 'desktop' ? <Text style={styles.keys}>Keys: Space shows the answer · 1 Forgot · 2 Hard · 3 Got it</Text> : <View style={styles.icon} />}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  barPhone: { paddingTop: 4, paddingHorizontal: 12 },
  barWide: { height: 64, paddingHorizontal: 24, gap: 16, backgroundColor: color.surface, borderBottomWidth: 1, borderBottomColor: color.border },
  icon: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  x: { fontFamily: font.ui, fontSize: 20, color: color.textSecondary },
  where: { flex: 1, gap: 6 },
  whereWide: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 16 },
  label: { fontFamily: font.ui, fontSize: 13, lineHeight: 17, color: color.muted },
  labelWide: { fontSize: 14 },
  track: { height: 4, borderRadius: 2, backgroundColor: color.border },
  trackWide: { width: 280 },
  fill: { backgroundColor: color.teal },
  keys: { fontFamily: font.ui, fontSize: 13, color: color.muted },
});
