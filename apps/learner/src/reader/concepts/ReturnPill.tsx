import { font, radius, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';

/** 0 6px 20px in the theme's own shade, in one style (the web makes one shadow of the four). */
const SHADOW = { shadowOpacity: 1, shadowRadius: 20, shadowOffset: { width: 0, height: 6 } } as const;

/**
 * The way back after a link (boards LinkOpened*, LinkBack*): a dark pill in the reader's pill slot, "← Fever of unknown
 * origin" (or "← Back to where you were" within one note), and a ✕ 44 wide that lets it go and keeps her here.
 */
export function ReturnPill({ label, onBack, onDismiss }: { label: string; onBack: () => void; onDismiss: () => void }) {
  const t = useReaderTheme();
  return (
    <View style={[styles.pill, { backgroundColor: t.float, borderColor: t.floatEdge, shadowColor: t.floatShadow, ...SHADOW }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Back to ${label === 'Back to where you were' ? 'where you were' : label}`} onPress={onBack} style={({ pressed }) => [styles.back, pressed && { backgroundColor: t.floatPressed }]}>
        <Text style={[styles.arrow, { color: t.onFloat }]}>←</Text>
        <Text numberOfLines={1} style={[styles.label, { color: t.onFloat }]}>{label}</Text>
      </Pressable>
      <View style={[styles.rule, { backgroundColor: t.floatLit }]} />
      <Pressable accessibilityRole="button" accessibilityLabel="Stay here" onPress={onDismiss} style={({ pressed }) => [styles.close, pressed && { backgroundColor: t.floatPressed }]}>
        <Text style={[styles.x, { color: t.onFloat }]}>✕</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', height: 52, padding: 4, borderWidth: 1, borderRadius: radius.pill, maxWidth: 360, elevation: 10 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 44, paddingLeft: 16, paddingRight: 12, borderRadius: radius.pill, flexShrink: 1 },
  arrow: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  label: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, flexShrink: 1 },
  rule: { width: 1, height: 20 },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill },
  x: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
});
