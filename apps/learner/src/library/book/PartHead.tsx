import type { LibraryPart } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { RowChevron } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { partHeadLine, partTitle } from './show';

/**
 * A part's head on its own page (boards LibPartPhone, LibPartPortrait), under "‹ Library": PART 5 as an eyebrow, the
 * book's own name as the page's title, how much is read and how many chapters have notes, the bar, and Today's topic
 * as a one-line strip when this part holds it (rule 1).
 */
export function PartHead({ part, onToday }: { part: LibraryPart; onToday: (slug: string) => void }) {
  const c = part.counts;
  const bar = c.read > 0 && c.notes > 0 ? c.read / c.notes : null;
  const today = part.today;
  return (
    <View style={styles.head}>
      <View style={styles.words}>
        {part.number > 0 ? <Text style={styles.eyebrow}>{`PART ${part.number}`}</Text> : null}
        <Text accessibilityRole="header" aria-level={1} style={styles.title}>
          {partTitle(part)}
        </Text>
        <Text style={styles.line}>{partHeadLine(c)}</Text>
      </View>
      {bar !== null ? (
        <View style={styles.track} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <View style={[styles.fill, { width: `${Math.round(bar * 100)}%` }]} />
        </View>
      ) : null}
      {today ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Today’s topic: ${today.title}${today.section !== null ? `, section ${today.section}` : ''}. Opens the note.`}
          onPress={() => onToday(today.slug)}
          style={({ pressed }) => [styles.today, pressed && styles.pressed]}
        >
          <View style={styles.ring}>
            <View style={styles.dot} />
          </View>
          <Text style={styles.todayText} numberOfLines={1}>
            <Text style={styles.todayLead}>Today</Text>
            {` · ${today.title}${today.section !== null ? ` · Section ${today.section}` : ''}`}
          </Text>
          <RowChevron />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { gap: space.md },
  pressed: { opacity: 0.7 },
  words: { gap: space.xs },
  eyebrow: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, letterSpacing: 0.6, color: color.tealText },
  title: { fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, color: color.ink },
  line: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  track: { height: 4, borderRadius: 2, backgroundColor: color.border, overflow: 'hidden' },
  fill: { height: 4, borderRadius: 2, backgroundColor: color.teal },
  today: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, borderRadius: radius.lg, backgroundColor: color.tealTint },
  ring: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: color.teal, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: color.teal },
  todayText: { flex: 1, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.ink },
  todayLead: { fontFamily: font.uiSemibold, color: color.tealText },
});
