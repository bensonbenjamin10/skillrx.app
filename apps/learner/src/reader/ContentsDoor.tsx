import { font, touchTarget, type } from '@skillrx/tokens';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';
import { useReaderTheme } from './theme';

const WEB = Platform.OS === 'web';

interface Props {
  label: string;
  /** How many there are; 0 shows no number. */
  count: number;
  /** Beside the note, where the list is set smaller. */
  small: boolean;
  /** It opens and closes something under itself (Sources). */
  expanded?: boolean;
  onPress: () => void;
}

/** A row at the foot of the contents: Checks you missed, My marks, Sources, each with its number (boards ReaderPhoneContents, ReaderWeb). */
export function ContentsDoor({ label, count, small, expanded, onPress }: Props) {
  const t = useReaderTheme();
  const state = expanded === undefined ? null : WEB ? { 'aria-expanded': expanded } : { accessibilityState: { expanded } };
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={count ? `${label}, ${count}` : label} {...state} onPress={onPress} style={({ pressed }) => [styles.row, { minHeight: small ? touchTarget + 2 : 48, borderTopColor: t.track }, pressed && styles.pressed]}>
      <Text style={[styles.label, small && styles.small, { color: small ? t.secondary : t.ink }]}>{label}</Text>
      {count ? <Text style={[styles.count, small && styles.countSmall, { color: t.muted }]}>{count}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: 1 },
  // Its own width first, then the room left (no zero basis on a Text, R1-176): the count stays at the end.
  label: { flexGrow: 1, flexShrink: 1, minWidth: 0, fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line },
  small: { fontSize: type.label.size, lineHeight: type.label.line },
  count: { fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, fontVariant: ['tabular-nums'] },
  countSmall: { fontSize: type.caption.size, lineHeight: type.caption.line },
  pressed: { opacity: 0.6 },
});
