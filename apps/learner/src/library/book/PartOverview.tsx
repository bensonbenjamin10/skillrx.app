import type { LibraryPart } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PartHead } from './PartHead';

/**
 * A part's pane on two columns while no note is chosen (board LibPartTablet, rule 4 "What each size does"): the part's
 * head and today's topic, then its sections as jump links with how much of each is read.
 */
export function PartOverview({ part, onToday, onSection }: { part: LibraryPart; onToday: (slug: string) => void; onSection: (n: number) => void }) {
  return (
    <View style={styles.card}>
      <PartHead part={part} onToday={onToday} level={2} />
      {part.sections.length ? (
        <View>
          <Text accessibilityRole="header" aria-level={3} style={styles.head}>{`${part.sections.length} ${part.sections.length === 1 ? 'section' : 'sections'}`}</Text>
          {part.sections.map((s) => {
            const today = part.today?.section === s.number;
            return (
              <Pressable key={s.number} accessibilityRole="link" accessibilityLabel={`Section ${s.number}, ${s.title}. ${s.counts.read} of ${s.counts.notes} read.${today ? ' Today’s topic is here.' : ''}`} onPress={() => onSection(s.number)} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
                <Text style={styles.number}>{s.number}</Text>
                <Text style={styles.title}>{s.title}</Text>
                {today ? <Text style={styles.today}>Today</Text> : null}
                <Text style={styles.count}>{`${s.counts.read} of ${s.counts.notes}`}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.xxl, padding: space.xxl, gap: space.xl },
  head: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink, marginBottom: space.sm },
  row: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.xs },
  pressed: { opacity: 0.7 },
  number: { width: 24, fontFamily: font.heading, fontSize: type.label.size, color: color.tealText },
  title: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  today: { overflow: 'hidden', paddingHorizontal: space.sm, paddingVertical: 2, borderRadius: radius.pill, backgroundColor: color.tealTint, fontFamily: font.uiSemibold, fontSize: type.small.size, color: color.tealText },
  count: { minWidth: 48, textAlign: 'right', fontFamily: font.ui, fontSize: type.caption.size, color: color.muted },
});
