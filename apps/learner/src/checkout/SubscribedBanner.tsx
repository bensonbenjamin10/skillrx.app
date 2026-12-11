import type { Entitlement } from '@skillrx/contracts';
import { color, font, radius, type } from '@skillrx/tokens';
import { useReaderLayout } from '@skillrx/ui';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { subscribedLines } from './model';

/** How long the banner stays before it tucks away by itself (a tap dismisses it sooner). */
const SHOW_MS = 10_000;

/**
 * "Subscribed: straight back to reading" (board): an ink card over the top of the note, "You're on Yearly. Everything
 * is open." and when it renews, while the note opens past where free time stopped, without a restart.
 */
export function SubscribedBanner({ entitlement, onDone }: { entitlement: Entitlement; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, SHOW_MS);
    return () => clearTimeout(t);
  }, [onDone]);
  const { title, detail } = subscribedLines(entitlement);
  // As wide as the note's column (the layout seam), never a width of its own.
  const { contentWidth, layoutClass } = useReaderLayout();
  return (
    <Pressable
      accessibilityRole="alert"
      accessibilityLabel={`${title} ${detail}`}
      accessibilityHint="Dismisses"
      onPress={onDone}
      style={[styles.card, layoutClass === 'phone' ? styles.phone : { width: contentWidth }]}
    >
      <View style={styles.tick}>
        <Text style={styles.tickText}>✓</Text>
      </View>
      <View style={styles.text}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.detail}>{detail}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  phone: { alignSelf: 'stretch', marginHorizontal: 14 },
  card: {
    marginTop: 12,
    borderRadius: radius.lg,
    backgroundColor: color.ink,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    alignSelf: 'center',
    shadowColor: color.ink,
    shadowOpacity: 0.2,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  tick: { width: 32, height: 32, borderRadius: 16, backgroundColor: color.teal, alignItems: 'center', justifyContent: 'center' },
  tickText: { fontSize: type.body.size, color: color.onAccent },
  text: { flex: 1, gap: 2 },
  title: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.onAccent },
  detail: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.asideText },
});
