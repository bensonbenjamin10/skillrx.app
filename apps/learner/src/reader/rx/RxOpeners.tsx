import { font, radius, type } from '@skillrx/tokens';
import { Skeleton } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';
import { SAID } from './checks';

const ROWS = [{ h: 48, r: radius.lg }, { h: 48, r: radius.lg }] as const;

interface Props {
  /** Null while they are on their way: their two rows are held, so the sheet does not grow when they land. */
  openers: string[] | null;
  disabled: boolean;
  onAsk: (question: string) => void;
  /** "Check me on this": the note has a question on this line the doctor can be asked now. Costs no Rx answer. */
  onCheck?: () => void;
}

/**
 * The opening rows (board Rx2SuggestPhone): two questions about the selected line, and "Check me on this" where the
 * note has a question on it. They cost nothing until one is tapped; a tapped question is an ask, and a check is the
 * note's own question, which is not. Nothing is drawn when there is none to offer: the composer is enough.
 */
export function RxOpeners({ openers, disabled, onAsk, onCheck }: Props) {
  const t = useReaderTheme();
  if (openers && openers.length === 0 && !onCheck) return null;
  const row = (label: string, off: boolean, onPress: () => void) => (
    <Pressable key={label} accessibilityRole="button" accessibilityState={{ disabled: off }} disabled={off} onPress={onPress} style={({ pressed }) => [styles.row, { borderColor: t.control, backgroundColor: t.surface }, pressed && styles.pressed]}>
      <Text style={[styles.text, { color: off ? t.muted : t.ink }]}>{label}</Text>
      <Text aria-hidden style={[styles.arrow, { color: off ? t.muted : t.tealText }]}>→</Text>
    </Pressable>
  );
  return (
    <View style={styles.wrap}>
      <Text style={[styles.lead, { color: t.secondary }]}>What would help with this line?</Text>
      {openers ? openers.map((q) => row(q, disabled, () => onAsk(q))) : <Skeleton bones={ROWS} label="Rx is finding questions about this line" tint={t.track} gap={8} />}
      {openers && onCheck ? row(SAID.opening, false, onCheck) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  lead: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: 22, marginBottom: 2 },
  row: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderRadius: radius.lg },
  text: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: 20 },
  arrow: { fontFamily: font.uiSemibold, fontSize: type.body.size },
  pressed: { opacity: 0.7 },
});
