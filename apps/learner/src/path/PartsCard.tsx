import type { PathPlan } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { OTHER_CHAPTERS, partCount } from './view';

/**
 * The path by the part of the book (boards "Path, tablet" and "Path, web"): each part with how many of its topics
 * are read and a bar that says the same, in book order. Beside the rail where the window has two columns.
 */
export function PartsCard({ plan }: { plan: PathPlan }) {
  return (
    <View style={styles.card}>
      <Text accessibilityRole="header" aria-level={2} style={styles.title}>By part of the book</Text>
      {plan.parts.map((p) => {
        const name = p.title ?? OTHER_CHAPTERS;
        return (
          <View key={name} accessible accessibilityLabel={`${name}: ${partCount(p)}`} style={styles.part}>
            <View style={styles.row}>
              <Text style={styles.name}>{name}</Text>
              <Text style={styles.count}>{partCount(p)}</Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${Math.round((p.read / p.total) * 100)}%` }]} />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.xxl, padding: space.xl, gap: space.lg },
  title: { fontFamily: font.heading, fontSize: type.lead.size, lineHeight: type.lead.line, color: color.ink },
  part: { gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'baseline', gap: space.md },
  name: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  count: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  track: { height: 4, borderRadius: 2, backgroundColor: color.skeleton, overflow: 'hidden' },
  fill: { height: 4, borderRadius: 2, backgroundColor: color.teal },
});
