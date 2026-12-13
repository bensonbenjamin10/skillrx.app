import type { BlockMark, TopicRead } from '@skillrx/contracts';

type TrustLine = TopicRead['trust'];
import { font, radius, touchTarget, type } from '@skillrx/tokens';
import { RowChevron, useReaderLayout } from '@skillrx/ui';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Section } from './model';
import { useReaderTheme } from './theme';
import { TrustLineView } from './TrustLineView';

interface Props {
  sections: Section[];
  /** The section the doctor is in (-1 before the first). */
  current: number;
  /** The margin marks in each section: a miss shows an amber dot, otherwise a tick. */
  marks: Array<BlockMark['mark'] | undefined>;
  trust: TrustLine;
  onGo: (blockId: string) => void;
  /** The door to My marks at the list's foot ("My marks (5)"). */
  door?: { label: string; onOpen: () => void };
}

/**
 * "In this note" beside the column on tablet and web (board "Reader, tablet"): the note's sections with their minutes,
 * the one being read highlighted, those above it done; at the foot, the door to My marks and the trust line.
 */
export function SectionList({ sections, current, marks, trust, onGo, door }: Props) {
  const t = useReaderTheme();
  const drawer = useReaderLayout().contentsDrawer;
  return (
    <View style={styles.fill}>
      <ScrollView contentContainerStyle={styles.list}>
        {/* In the drawer (a tablet held upright) its own title, "Contents", says it. */}
        {drawer ? null : <Text style={[styles.head, { color: t.muted }]}>In this note</Text>}
        {sections.map((s, i) => {
          const on = i === current;
          const done = i < current;
          return (
            <Pressable
              key={s.blockId}
              accessibilityRole="button"
              {...(on ? (Platform.OS === 'web' ? { 'aria-current': 'location' as const } : { accessibilityState: { selected: true } }) : null)}
              accessibilityLabel={`${s.title}${done ? ', done' : s.minutes ? `, ${s.minutes} minutes` : ''}`}
              onPress={() => onGo(s.blockId)}
              style={[styles.row, on && { backgroundColor: t.tealTint }]}
            >
              <Text numberOfLines={2} style={[styles.title, { color: on ? t.tealText : t.secondary }, on && styles.on]}>{s.title}</Text>
              {marks[i] === 'missed' ? <View style={[styles.dot, { backgroundColor: t.amber }]} /> : marks[i] === 'knew' ? <Text style={{ color: t.teal, lineHeight: type.label.line }}>✓</Text> : null}
              <Text style={[styles.meta, { color: t.muted }]}>{done ? 'done' : s.minutes ? `${s.minutes} min` : ''}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
      {door ? (
        <Pressable accessibilityRole="button" onPress={door.onOpen} style={({ pressed }) => [styles.door, { borderTopColor: t.bar }, pressed && styles.pressed]}>
          <Text style={[styles.doorText, { color: t.ink }]}>{door.label}</Text>
          <RowChevron />
        </Pressable>
      ) : null}
      <TrustLineView stacked trust={trust} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, paddingHorizontal: 8, paddingVertical: 20 },
  list: { gap: 2 },
  head: { fontFamily: font.uiSemibold, fontSize: type.small.size, paddingHorizontal: 8, paddingBottom: 8 },
  // Two lines at most, then an ellipsis; the minutes sit on the title's first line (round 2, A28).
  row: { minHeight: touchTarget, flexDirection: 'row', alignItems: 'flex-start', gap: 6, paddingHorizontal: 8, paddingVertical: 11, borderRadius: radius.sm },
  title: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  on: { fontFamily: font.uiSemibold },
  door: { minHeight: touchTarget + 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, paddingHorizontal: 8, marginBottom: 8 },
  doorText: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  pressed: { opacity: 0.6 },
  dot: { width: 8, height: 8, borderRadius: 4, marginTop: 7 },
  meta: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.label.line },
});
