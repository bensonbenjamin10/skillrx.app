import type { LibraryCounts } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { RowChevron } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { partBar, partLine, type Show } from './show';

/**
 * One of the book's parts on Home (boards LibHome*, LibStates "A part row's kinds"): its number in a tile, the book's
 * own name (two lines at most, the number never moves), how much is read in the filter's terms, then "Today's topic"
 * or "Continue" when the part holds it, and a 4 px bar once a note is read.
 */
export function PartRow({ number, title, counts, show, tag, onPress }: { number: number; title: string; counts: LibraryCounts; show: Show; tag: 'today' | 'continue' | null; onPress: () => void }) {
  const line = partLine(counts, show);
  const bar = partBar(counts, show);
  const tagText = tag === 'today' ? 'Today’s topic' : tag === 'continue' ? 'Continue' : null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${number > 0 ? `Part ${number}, ` : ''}${title}. ${line}${tagText ? `. ${tagText}` : ''}.`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.tile}>
        <Text style={styles.number}>{number > 0 ? number : '–'}</Text>
      </View>
      <View style={styles.words}>
        <Text style={styles.title} numberOfLines={2}>{title}</Text>
        <Text style={styles.line}>
          {line}
          {/* The dot keeps to the tag, so a wrapped line never ends in it (design pass L4). */}
          {tagText ? <Text style={styles.tag}>{` ·\u00a0${tagText}`}</Text> : null}
        </Text>
        {bar !== null ? (
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${Math.round(bar * 100)}%` }]} />
          </View>
        ) : null}
      </View>
      <RowChevron />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: space.md, paddingHorizontal: space.lg, minHeight: 64 },
  pressed: { opacity: 0.7 },
  tile: { width: 32, height: 32, borderRadius: radius.sm, backgroundColor: color.frame, alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start', marginTop: 2 },
  number: { fontFamily: font.heading, fontSize: type.label.size, color: color.ink },
  words: { flex: 1, gap: 2 },
  title: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  line: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  tag: { fontFamily: font.uiSemibold, color: color.tealText },
  track: { marginTop: 6, height: 4, borderRadius: 2, backgroundColor: color.frame, width: '85%', maxWidth: 240, overflow: 'hidden' },
  fill: { height: 4, borderRadius: 2, backgroundColor: color.teal },
});
