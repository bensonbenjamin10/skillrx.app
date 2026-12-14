import { color, font, radius, space, type } from '@skillrx/tokens';
import { RowChevron } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';

/**
 * The head a part's page and the panes share (boards LibPart*, LibHomeTablet "Where you stand", LibPartTablet): an
 * eyebrow, a title in the heading face, one line, the 4 px bar once something is read, and Today's topic as a strip.
 */
export function HeadBlock({ eyebrow, title, line, bar, today, level }: { eyebrow: string | null; title: string; line: string; bar: number | null; today: { text: string; onPress: () => void } | null; level: 1 | 2 }) {
  return (
    <View style={styles.head}>
      <View style={styles.words}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text accessibilityRole="header" aria-level={level} style={level === 1 ? styles.title : styles.paneTitle}>
          {title}
        </Text>
        <Text style={styles.line}>{line}</Text>
      </View>
      {bar !== null ? (
        <View style={styles.track} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <View style={[styles.fill, { width: `${Math.round(bar * 100)}%` }]} />
        </View>
      ) : null}
      {today ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`Today’s topic: ${today.text.replace(/ · /g, ', ')}. Opens the note.`} onPress={today.onPress} style={({ pressed }) => [styles.today, pressed && styles.pressed]}>
          <View style={styles.ring}>
            <View style={styles.dot} />
          </View>
          <Text style={styles.todayText} numberOfLines={1}>
            <Text style={styles.todayLead}>Today</Text>
            {` · ${today.text}`}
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
  paneTitle: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink },
  line: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  track: { height: 4, borderRadius: 2, backgroundColor: color.border, overflow: 'hidden' },
  fill: { height: 4, borderRadius: 2, backgroundColor: color.teal },
  today: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, borderRadius: radius.lg, backgroundColor: color.tealTint },
  ring: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: color.teal, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: color.teal },
  todayText: { flex: 1, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.ink },
  todayLead: { fontFamily: font.uiSemibold, color: color.tealText },
});
