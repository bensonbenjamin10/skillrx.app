import type { LibraryPart } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { partTitle } from './show';

type Neighbour = LibraryPart['parts'][number];

/** The end of a part (board LibStates "The end of a part"): the parts on either side, each one tap away. */
export function PartFoot({ part, onPart }: { part: LibraryPart; onPart: (n: number) => void }) {
  const at = part.parts.findIndex((p) => p.number === part.number);
  const before = at > 0 ? part.parts[at - 1] : undefined;
  const after = at >= 0 && at < part.parts.length - 1 ? part.parts[at + 1] : undefined;
  if (!before && !after) return null;
  return (
    <View style={styles.row}>
      {before ? <Side p={before} side="before" onPress={() => onPart(before.number)} /> : <View style={styles.fill} />}
      {after ? <Side p={after} side="after" onPress={() => onPart(after.number)} /> : <View style={styles.fill} />}
    </View>
  );
}

function Side({ p, side, onPress }: { p: Neighbour; side: 'before' | 'after'; onPress: () => void }) {
  const label = p.number > 0 ? `Part ${p.number}` : 'Other chapters';
  const end = side === 'after';
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${end ? 'Next' : 'Previous'} part: ${label}, ${partTitle(p)}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, styles.fill, pressed && styles.pressed]}
    >
      <Text style={[styles.kicker, end && styles.right]}>{end ? `${label} ›` : `‹ ${label}`}</Text>
      <Text style={[styles.title, end && styles.right]} numberOfLines={2}>
        {partTitle(p)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.md, marginTop: space.xl },
  fill: { flex: 1 },
  card: { minHeight: 72, gap: 2, padding: space.lg, borderWidth: 1, borderColor: color.border, borderRadius: radius.card, backgroundColor: color.surface },
  pressed: { opacity: 0.7 },
  kicker: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
  title: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.ink },
  right: { textAlign: 'right' },
});
