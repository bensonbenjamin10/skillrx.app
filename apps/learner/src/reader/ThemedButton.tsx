import { font, radius, type } from '@skillrx/tokens';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { useReaderTheme } from './theme';

/** The one filled button at the foot of a note (boards ReaderPhoneEnd, ReaderPhoneLimit): 48 tall, as wide as its words. */
export function ThemedButton({ label, busy, onPress }: { label: string; busy?: boolean; onPress: () => void }) {
  const t = useReaderTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ busy: !!busy, disabled: !!busy }} disabled={busy} onPress={onPress} style={({ pressed }) => [styles.box, { backgroundColor: t.teal }, pressed && styles.pressed]}>
      {busy ? <ActivityIndicator size="small" color={t.onAccent} /> : null}
      <Text style={[styles.text, { color: t.onAccent }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: { minHeight: 48, flexDirection: 'row', gap: 8, paddingHorizontal: 26, alignItems: 'center', justifyContent: 'center', borderRadius: radius.lg },
  pressed: { opacity: 0.85 },
  text: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line },
});
