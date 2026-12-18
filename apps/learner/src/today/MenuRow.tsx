import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';

/**
 * One row of a list sheet (Me): a label, an optional quieter line, a chevron; `destructive` is red with no chevron. A
 * screen reader hears the label and the line once, as the row's name; the chevron is drawing only. `teal`: the line is
 * in teal text (Me's "Your plan", board MePlan). `pending`: the line is still being read, drawn as a bone of its height
 * so the row never grows when it lands (review U6). No `onPress`: the row is information only, with no chevron and no
 * press (Me's "Your plan" for a plan the device cannot act on, review H1).
 */
export function MenuRow({ label, detail, destructive, teal, pending, onPress }: { label: string; detail?: string | null; destructive?: boolean; teal?: boolean; pending?: boolean; onPress?: () => void }) {
  const name = detail ? `${label}, ${detail}` : label;
  const words = (
    <View style={styles.words}>
      <Text style={[styles.label, destructive && styles.danger]}>{label}</Text>
      {detail ? (
        <Text style={[styles.detail, teal && styles.teal]}>{detail}</Text>
      ) : pending ? (
        <View style={styles.pending} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <View style={styles.bone} />
        </View>
      ) : null}
    </View>
  );
  if (!onPress)
    return (
      <View accessible accessibilityLabel={name} style={styles.row}>
        {words}
      </View>
    );
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={name} onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {words}
      {destructive ? null : <Text style={styles.chevron} aria-hidden accessibilityElementsHidden importantForAccessibility="no">›</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: touchTarget + 12, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm },
  pressed: { opacity: 0.7 },
  words: { flex: 1, gap: 2 },
  label: { fontFamily: font.uiMedium, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  danger: { color: color.danger },
  detail: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  teal: { color: color.tealText },
  pending: { height: type.caption.line, justifyContent: 'center' },
  bone: { width: '60%', height: type.small.size, borderRadius: radius.xs, backgroundColor: color.skeleton },
  chevron: { fontFamily: font.ui, fontSize: type.title.size, color: color.muted },
});
