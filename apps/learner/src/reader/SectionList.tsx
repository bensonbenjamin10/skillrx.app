import type { BlockMark, TopicRead } from '@skillrx/contracts';

type TrustLine = TopicRead['trust'];
import { font, radius, touchTarget, type } from '@skillrx/tokens';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Section } from './model';
import { useReaderTheme } from './theme';
import { TrustLineView } from './TrustLineView';

interface Props {
  sections: Section[];
  /** The section the doctor is in (-1 before the first). */
  current: number;
  blockCount: number;
  /** The margin marks in each section: a miss shows an amber dot, otherwise a tick. */
  marks: Array<BlockMark['mark'] | undefined>;
  trust: TrustLine;
  onGo: (blockId: string) => void;
}

/**
 * "In this note" beside the column on tablet and web (board "Reader, tablet"): the note's sections with their minutes,
 * the one being read highlighted, those above it done; and the trust line at the foot.
 */
export function SectionList({ sections, current, blockCount, marks, trust, onGo }: Props) {
  const t = useReaderTheme();
  return (
    <View style={styles.fill}>
      <ScrollView contentContainerStyle={styles.list}>
        <Text style={[styles.head, { color: t.muted }]}>{`IN THIS NOTE · ${blockCount} BLOCKS`}</Text>
        {sections.map((s, i) => {
          const on = i === current;
          const done = i < current;
          return (
            <Pressable
              key={s.blockId}
              accessibilityRole="button"
              accessibilityLabel={`${s.title}${done ? ', done' : s.minutes ? `, ${s.minutes} minutes` : ''}`}
              onPress={() => onGo(s.blockId)}
              style={[styles.row, on && { backgroundColor: t.tealTint }]}
            >
              <Text numberOfLines={2} style={[styles.title, { color: on ? t.tealText : t.secondary }, on && styles.on]}>{s.title}</Text>
              {marks[i] === 'missed' ? <View style={[styles.dot, { backgroundColor: t.amber }]} /> : marks[i] === 'knew' ? <Text style={{ color: t.teal }}>✓</Text> : null}
              <Text style={[styles.meta, { color: t.muted }]}>{done ? 'done' : s.minutes ? `${s.minutes} min` : ''}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
      <TrustLineView stacked trust={trust} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, paddingHorizontal: 14, paddingVertical: 20 },
  list: { gap: 2 },
  head: { fontFamily: font.uiSemibold, fontSize: type.small.size, letterSpacing: 0.5, paddingHorizontal: 8, paddingBottom: 8 },
  row: { minHeight: touchTarget, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, borderRadius: radius.sm },
  title: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  on: { fontFamily: font.uiSemibold },
  dot: { width: 8, height: 8, borderRadius: 4 },
  meta: { fontFamily: font.ui, fontSize: type.small.size },
});
