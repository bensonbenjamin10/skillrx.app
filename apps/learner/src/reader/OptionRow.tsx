import type { OptionKey, Span } from '@skillrx/contracts';
import { font, radius, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Rich } from './blocks/Rich';
import { useReaderTheme } from './theme';

/** idle: not yet answered; picked: chosen, waiting for Sure/Guessing; then, after the server's verdict, how it fared. */
export type OptionState = 'idle' | 'picked' | 'wrongPick' | 'rightPick' | 'answer' | 'other';

/**
 * One answer option (boards "Warm-up", "Taster", "Reader, tablet"). A row ("A. Lymphoma") in a note's quick check, a
 * tile with a radio in the warm-up (`full`: one to a row, when any option of the question is long). After the verdict: the doctor's wrong pick in red ("your pick"), the answer in
 * teal (✓), the rest quiet.
 */
export function OptionRow({ k, text, state, onPress, tile, full }: { k: OptionKey; text: readonly Span[]; state: OptionState; onPress?: () => void; tile?: boolean; full?: boolean }) {
  const t = useReaderTheme();
  const answered = state === 'wrongPick' || state === 'rightPick' || state === 'answer' || state === 'other';
  const box =
    state === 'picked' ? { borderColor: t.teal, borderWidth: 2, backgroundColor: t.tealTint }
    : state === 'wrongPick' ? { borderColor: t.danger, borderWidth: 2, backgroundColor: t.dangerTint }
    : state === 'rightPick' || state === 'answer' ? { borderColor: t.teal, borderWidth: 2, backgroundColor: t.tealTint }
    : { borderColor: answered ? t.border : t.control, borderWidth: 1, backgroundColor: t.surface };
  const strong = state === 'rightPick' || state === 'answer' || state === 'picked';
  const suffix = state === 'wrongPick' ? ' · your pick' : state === 'rightPick' ? ' · your pick ✓' : state === 'answer' ? ' ✓' : '';
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: state === 'picked', disabled: answered || !onPress }}
      disabled={answered || !onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.row, tile && (full ? styles.tileFull : styles.tile), box, pressed && styles.pressed]}
    >
      {tile ? (
        <View style={[styles.radio, state === 'picked' ? { backgroundColor: t.teal, borderColor: t.teal } : { borderColor: t.control }]}>
          {state === 'picked' ? <Text style={[styles.check, { color: t.onAccent }]}>✓</Text> : null}
        </View>
      ) : null}
      <Rich spans={tile ? text : [{ text: `${k}. ` }, ...text]} style={[styles.text, { color: t.ink }, strong && styles.strong]}>
        {suffix ? <Text>{suffix}</Text> : null}
      </Rich>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 48, borderRadius: radius.md, paddingVertical: 11, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  tile: { flexBasis: '47%', flexGrow: 1 },
  tileFull: { flexBasis: '100%' },
  pressed: { opacity: 0.85 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  check: { fontSize: type.small.size, lineHeight: type.small.line },
  text: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  strong: { fontFamily: font.uiSemibold },
});
