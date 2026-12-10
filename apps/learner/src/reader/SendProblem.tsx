import { font, radius, touchTarget } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from './theme';

/** An answer that did not reach the server (board "States", "Error · answer didn't send"). The pick stays on the device. */
export function SendProblem({ onRetry }: { onRetry: () => void }) {
  const t = useReaderTheme();
  return (
    <View accessibilityRole="alert" style={[styles.box, { backgroundColor: t.surface, borderColor: t.border }]}>
      <Text style={[styles.title, { color: t.ink }]}>Couldn't save your answer.</Text>
      <Text style={[styles.body, { color: t.muted }]}>Your pick is kept on the device. Nothing is lost.</Text>
      <Pressable accessibilityRole="button" onPress={onRetry} style={({ pressed }) => [styles.button, { backgroundColor: t.teal }, pressed && styles.dim]}>
        <Text style={[styles.label, { color: t.onAccent }]}>Try again</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 1, borderRadius: radius.md, padding: 14, gap: 6 },
  title: { fontFamily: font.uiSemibold, fontSize: 15, lineHeight: 21 },
  body: { fontFamily: font.ui, fontSize: 13, lineHeight: 18 },
  button: { minHeight: touchTarget, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  label: { fontFamily: font.uiSemibold, fontSize: 15 },
  dim: { opacity: 0.85 },
});
