import type { OptionKey, Span } from '@skillrx/contracts';
import { font, radius, type } from '@skillrx/tokens';
import { spaceKey } from '@skillrx/ui';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Rich } from './blocks/Rich';
import { useReaderTheme } from './theme';

/** idle: not yet answered; picked: chosen, waiting for Sure/Guessing; then, after the server's verdict, how it fared. */
export type OptionState = 'idle' | 'picked' | 'wrongPick' | 'rightPick' | 'answer' | 'other';

/**
 * One answer option (boards "Warm-up", "Taster", "Reader, tablet"): a lettered row ("A. Lymphoma"), the same in the
 * warm-up and a note's quick check (round 2, A19); `half` sets two to a row when every option is short. After the
 * verdict: the doctor's wrong pick in red ("your pick"), the answer in teal (✓), the rest quiet.
 */
export function OptionRow({ k, text, state, onPress, half }: { k: OptionKey; text: readonly Span[]; state: OptionState; onPress?: () => void; half?: boolean }) {
  const t = useReaderTheme();
  const answered = state === 'wrongPick' || state === 'rightPick' || state === 'answer' || state === 'other';
  const box =
    state === 'picked' ? { borderColor: t.teal, borderWidth: 2, backgroundColor: t.tealTint }
    : state === 'wrongPick' ? { borderColor: t.danger, borderWidth: 2, backgroundColor: t.dangerTint }
    : state === 'rightPick' || state === 'answer' ? { borderColor: t.teal, borderWidth: 2, backgroundColor: t.tealTint }
    : { borderColor: answered ? t.border : t.control, borderWidth: 1, backgroundColor: t.surface };
  const strong = state === 'rightPick' || state === 'answer' || state === 'picked';
  // The doctor's pick stays the checked radio after the verdict, so a screen reader still says which one they chose.
  const checked = state === 'picked' || state === 'wrongPick' || state === 'rightPick';
  const suffix = state === 'wrongPick' ? ' · your pick' : state === 'rightPick' ? ' · your pick ✓' : state === 'answer' ? ' ✓' : '';
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked, disabled: answered || !onPress }}
      aria-checked={checked}
      disabled={answered || !onPress}
      onPress={onPress}
      {...spaceKey(answered ? null : onPress)}
      style={({ pressed }) => [styles.row, half && styles.half, box, pressed && styles.pressed]}
    >
      <Rich spans={[{ text: `${k}. ` }, ...text]} style={[styles.text, { color: t.ink }, strong && styles.strong]}>
        {suffix ? <Text>{suffix}</Text> : null}
      </Rich>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 48, borderRadius: radius.md, paddingVertical: 11, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  half: { flexBasis: '47%', flexGrow: 1 },
  pressed: { opacity: 0.85 },
  text: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  strong: { fontFamily: font.uiSemibold },
});
