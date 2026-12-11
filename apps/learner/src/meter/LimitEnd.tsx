import { font, radius, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../reader/theme';

/**
 * Where the note stops at the limit (board "Limit"): after the block the doctor was in, never mid-sentence. The plans
 * open from here; the place is saved.
 */
export function LimitEnd({ nothingOpen, onPlans }: { nothingOpen: boolean; onPlans: () => void }) {
  const t = useReaderTheme();
  return (
    <View style={styles.end}>
      <Text style={[styles.text, { color: t.muted }]}>
        {nothingOpen ? "Today's free reading is used up. This note opens again with tomorrow's free time." : '— You finished this block. Your free time ends here. —'}
      </Text>
      <Pressable accessibilityRole="button" onPress={onPlans} style={({ pressed }) => [styles.button, { borderColor: t.teal }, pressed && styles.dim]}>
        <Text style={[styles.label, { color: t.tealText }]}>See plans</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  end: { marginTop: 14, gap: 14, alignItems: 'center' },
  text: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, textAlign: 'center' },
  button: { minHeight: touchTarget + 4, paddingHorizontal: 22, borderRadius: radius.lg, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: font.uiSemibold, fontSize: type.label.size },
  dim: { opacity: 0.85 },
});
