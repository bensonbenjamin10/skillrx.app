import { color, font, radius, touchTarget, type } from '@skillrx/tokens';
import type { LayoutClass, RecallLayout } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface Props {
  /** "Recall · 3 of 6", with "· 1 again at the end" when a forgot grew the session and "· 1 came back" once it did; null on the done screen and while loading (the bar stays, so nothing jumps). */
  at: { at: number; of: number; fraction: number; back: number; later: number } | null;
  /** Today's recall is done: the bar is full. */
  done: boolean;
  layoutClass: LayoutClass;
  /** Its height and side inset, from the layout seam (the ⋯ menu opens under it, at the same inset). */
  bar: RecallLayout['bar'];
  /** Show the keys (the web, once a hardware keyboard was used). */
  keys: boolean;
  onClose: () => void;
  /** The card's ⋯ menu; null when no card is on screen (the space stays, so nothing jumps). */
  onMenu: (() => void) | null;
  /** No session to measure (nothing due, or recall already done today): no bar, so nothing reads as just finished (A52). */
  noBar?: boolean;
}

const KEY_HINTS: ReadonlyArray<{ keys: string[]; say: string }> = [
  { keys: ['Space'], say: 'show answer' },
  { keys: ['1', '2', '3'], say: 'rate' },
];

/**
 * Recall's top bar (boards "Recall", "Recall, tablet", "Recall, web", revision 2): close, where the doctor is in today's
 * recall and its bar (the share RATED), the card's ⋯ menu, and on the web the keys once a keyboard is in use. Closing
 * needs no confirm: every rating is sent (or kept on the device) as it is given.
 */
export function RecallTopBar({ at, done, layoutClass, bar, keys, onClose, onMenu, noBar = false }: Props) {
  const wide = layoutClass !== 'phone';
  const fraction = done ? 1 : at ? Math.max(0.02, at.fraction) : 0;
  const fill = { width: `${Math.round(Math.min(1, fraction) * 100)}%` as const };
  // The bar as a progress bar for screen readers: cards rated of the session.
  const value = at ? { max: at.of, now: at.at - 1, text: `Card ${at.at} of ${at.of}` } : { max: 1, now: done ? 1 : 0, text: done ? 'Done' : 'Recall' };
  return (
    <View style={[styles.bar, wide ? styles.barWide : styles.barPhone, { height: bar.height, paddingHorizontal: bar.inset }]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Close recall" onPress={onClose} style={styles.icon}>
        <Text style={styles.x}>✕</Text>
      </Pressable>
      <View style={wide ? styles.whereWide : styles.where}>
        {/* Read politely as it changes: "Recall · 3 of 6" as each card opens. */}
        <Text accessibilityLiveRegion="polite" style={[styles.label, wide && styles.labelWide]}>
          {at ? `Recall · ${at.at} of ${at.of}` : 'Recall'}
          {at && at.back > 0 ? <Text style={styles.back}>{` · ${at.back} came back`}</Text> : null}
          {at && !at.back && at.later > 0 ? <Text style={styles.back}>{` · ${at.later} again at the end`}</Text> : null}
        </Text>
        <View
          role="progressbar"
          aria-label="Today's recall"
          aria-valuemin={0}
          aria-valuemax={value.max}
          aria-valuenow={value.now}
          aria-valuetext={value.text}
          style={[styles.track, wide && styles.trackWide, noBar && styles.noBar]}
        >
          {noBar ? null : <View style={[styles.track, styles.fill, fill]} />}
        </View>
        {wide ? <View style={styles.spacer} /> : null}
        {wide && keys && onMenu ? (
          <View accessibilityLabel="Keys: Space shows the answer, 1 2 3 rate" style={styles.keys}>
            {KEY_HINTS.map((h) => (
              <View key={h.say} style={styles.keyGroup}>
                {h.keys.map((k) => (
                  <Text key={k} style={styles.kbd}>{k}</Text>
                ))}
                <Text style={styles.say}>{h.say}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>
      {onMenu ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Card options: set this card aside, report it" onPress={onMenu} style={styles.icon}>
          <Text style={styles.dots}>⋯</Text>
        </Pressable>
      ) : (
        <View style={styles.icon} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  noBar: { backgroundColor: 'transparent' },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  barPhone: { paddingTop: 4 },
  barWide: { gap: 14, backgroundColor: color.surface, borderBottomWidth: 1, borderBottomColor: color.border },
  icon: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  x: { fontFamily: font.ui, fontSize: type.title.size, color: color.textSecondary },
  dots: { fontFamily: font.uiSemibold, fontSize: type.title.size, lineHeight: type.title.line, color: color.textSecondary },
  where: { flex: 1, gap: 6 },
  whereWide: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 16 },
  label: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  labelWide: { fontSize: type.label.size },
  back: { color: color.ink },
  track: { height: 4, borderRadius: 2, backgroundColor: color.border },
  trackWide: { width: 280 },
  fill: { backgroundColor: color.teal },
  spacer: { flex: 1 },
  keys: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  keyGroup: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  kbd: { minWidth: 18, paddingHorizontal: 6, paddingVertical: 1, borderWidth: 1, borderBottomWidth: 2, borderColor: color.control, borderRadius: 6, backgroundColor: color.surface, fontFamily: font.ui, fontSize: type.small.size, color: color.textSecondary, textAlign: 'center', overflow: 'hidden' },
  say: { fontFamily: font.ui, fontSize: type.caption.size, color: color.muted, marginLeft: 2 },
});
