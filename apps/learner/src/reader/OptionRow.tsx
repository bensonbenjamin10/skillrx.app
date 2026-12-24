import type { OptionKey, Span } from '@skillrx/contracts';
import { font, touchTarget, type } from '@skillrx/tokens';
import { spaceKey } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Tick } from '../library/book/Tick';
import { Rich } from './blocks/Rich';
import { optionSaid } from './options';
import { useGrown } from './textSize';
import { useReaderTheme } from './theme';

/** idle: not yet answered; picked: chosen, waiting for Sure/Guessing; then, after the server's verdict, how it fared. */
export type OptionState = 'idle' | 'picked' | 'wrongPick' | 'rightPick' | 'answer' | 'other';

/**
 * One answer option (boards ReaderPhonePick, ReaderPhoneAnswered): its letter, then its words, on a row under a line. The
 * one picked is tinted, with a dot; after the verdict the right one is tinted, with a tick, and a wrong pick says "Your
 * answer" in amber (amber means traps and misses).
 */
export function OptionRow({ k, text, state, onPress, pad }: { k: OptionKey; text: readonly Span[]; state: OptionState; onPress?: () => void; pad: number }) {
  const t = useReaderTheme();
  const grow = useGrown();
  const closed = !onPress || (state !== 'idle' && state !== 'picked');
  const lit = state === 'picked' || state === 'rightPick' || state === 'answer';
  // The doctor's pick stays the checked radio after the verdict, so a screen reader still says which one they chose.
  const checked = state === 'picked' || state === 'wrongPick' || state === 'rightPick';
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={optionSaid(k, text, state)}
      accessibilityState={{ checked, disabled: closed }}
      aria-checked={checked}
      disabled={closed}
      onPress={onPress}
      {...spaceKey(closed ? null : onPress)}
      style={({ pressed }) => [styles.row, { paddingHorizontal: pad, borderTopColor: t.tealRule }, (lit || pressed) && { backgroundColor: t.pick }]}
    >
      <Text style={grow([styles.letter, { color: t.tealText }])}>{k}</Text>
      <Rich spans={text} style={[styles.text, { color: t.ink }, lit && styles.strong]} />
      {state === 'picked' ? <View style={[styles.dot, { backgroundColor: t.tealText }]} /> : null}
      {state === 'rightPick' || state === 'answer' ? <Tick tint={t.tealText} /> : null}
      {state === 'wrongPick' ? <Text style={grow([styles.yours, { color: t.amberText }])}>Your answer</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: touchTarget + 2, borderTopWidth: 1, paddingVertical: 11, flexDirection: 'row', alignItems: 'center', gap: 12 },
  letter: { alignSelf: 'flex-start', minWidth: 16, fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line },
  text: { flex: 1, fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line },
  strong: { fontFamily: font.uiSemibold },
  dot: { width: 12, height: 12, borderRadius: 6 },
  yours: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
});
