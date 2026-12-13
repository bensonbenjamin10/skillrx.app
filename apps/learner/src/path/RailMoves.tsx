import { color, font, radius, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';

interface Props {
  moves: { slug: string; title: string; was: string; now: string }[];
  rest: string | null;
}

/**
 * The first topics a preview moves, inside the week they leave (boards PlanTablet, PlanWeb): the title, the day struck
 * through, an arrow and the new day; then the fold's words for the rest. Shown only while the preview is open beside it.
 */
export function RailMoves({ moves, rest }: Props) {
  return (
    <View style={styles.box}>
      {moves.map((m) => (
        <View key={m.slug} style={styles.row} accessible accessibilityLabel={`${m.title}, from ${m.was} to ${m.now}`}>
          <Text style={styles.title} numberOfLines={1}>
            {m.title}
          </Text>
          <Text style={styles.was}>{m.was}</Text>
          <Text style={styles.arrow} accessibilityElementsHidden importantForAccessibility="no">
            →
          </Text>
          <Text style={styles.now}>{m.now}</Text>
        </View>
      ))}
      {rest ? <Text style={styles.rest}>{rest}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { marginTop: space.sm, paddingHorizontal: space.md, paddingVertical: space.xs, borderWidth: 1, borderColor: color.border, borderRadius: radius.card, backgroundColor: color.tealTint },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 36 },
  title: { flex: 1, minWidth: 0, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  was: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, textDecorationLine: 'line-through' },
  arrow: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.tealText },
  now: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.tealText },
  rest: { paddingTop: space.xs, paddingBottom: 6, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
