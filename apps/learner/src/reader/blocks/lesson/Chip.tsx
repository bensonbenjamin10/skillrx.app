import type { Span } from '@skillrx/contracts';
import { font, radius, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useReaderTheme } from '../../theme';
import { Rich } from '../Rich';

/** A finding or an option the doctor taps: chosen (dark outline), right (teal), wrong (amber, marked "Not here") or plain. */
export function Chip({
  text,
  state = 'plain',
  onPress,
  label,
  disabled,
  wrongMark = 'Not here',
}: {
  text: readonly Span[];
  state?: 'plain' | 'chosen' | 'right' | 'wrong';
  onPress?: () => void;
  label?: string;
  disabled?: boolean;
  /** What a wrong chip says beside its colour. */
  wrongMark?: string;
}) {
  const t = useReaderTheme();
  const border = state === 'chosen' ? t.ink : state === 'right' ? t.teal : state === 'wrong' ? t.amber : t.control;
  const fill = state === 'right' ? t.tealTint : state === 'wrong' ? t.amberTint : t.surface;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: state === 'chosen', disabled: !!disabled }}
      disabled={disabled || !onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, { borderColor: border, borderWidth: state === 'plain' ? 1 : 2, backgroundColor: fill }, pressed && styles.pressed]}
    >
      <Rich spans={text} style={[styles.text, { color: t.ink }]} />
      {/* Never colour alone: a wrong chip also says so in words. */}
      {state === 'wrong' ? <Text style={[styles.mark, { color: t.amberText }]}>{wrongMark}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { minHeight: touchTarget, borderRadius: radius.md - 2, paddingVertical: 10, paddingHorizontal: 12, justifyContent: 'center' },
  text: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: 20 },
  mark: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, marginTop: 2 },
  pressed: { opacity: 0.85 },
});
