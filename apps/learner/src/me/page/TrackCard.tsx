import { color, font, numerals, openNotes, radius, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { Emphasised } from '../../start/Emphasised';
import type { Track } from './model';

const ON_TEAL = { accent: color.surface, surface: color.surface, outline: color.surface, text: color.tealText } as const;
const ON_LATE = { accent: openNotes.late, surface: 'transparent', outline: openNotes.late, text: openNotes.late } as const;

/**
 * Where the plan stands: the title, the server's sentence on the finish, and the road from today to the exam with the
 * finish on it. Teal while she finishes in time, amber when she would not.
 */
export function TrackCard({ track, onGoal }: { track: Track; onGoal: () => void }) {
  const { late, at } = track;
  const ink = { color: late ? openNotes.late : color.onAccent };
  return (
    <View style={[styles.card, late && styles.late]}>
      <View style={styles.head}>
        <Text accessibilityRole="header" aria-level={2} style={[styles.title, ink]}>{track.title}</Text>
        <Button size="md" variant="secondary" compact colors={late ? ON_LATE : ON_TEAL} label="Change goal" onPress={onGoal} />
      </View>
      {track.line ? <Emphasised line={track.line} style={[styles.line, ink]} /> : null}
      <View style={[styles.road, late && styles.roadLate]} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {at === null ? null : <View style={[styles.fill, { width: `${at * 100}%` }, late && styles.fillLate]} />}
        {at === null || late || at === 1 ? null : <View style={[styles.finish, { left: `${at * 100}%` }]} />}
      </View>
      <View style={styles.ends}>
        {track.ends.map((e) => (
          <View key={e.label} accessible accessibilityLabel={`${e.label}: ${e.value}`} style={styles.end}>
            <Text style={[styles.label, ink]}>{e.label}</Text>
            <Text style={[styles.value, ink]}>{e.value}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const FINISH = 22;
const styles = StyleSheet.create({
  card: { backgroundColor: color.teal, borderRadius: radius.xxl, paddingVertical: space.lg, paddingHorizontal: 18 },
  late: { backgroundColor: openNotes.lateTint },
  // With large text the button drops under the title, and the three facts take a line each.
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: space.md, rowGap: space.sm },
  title: { flexShrink: 1, fontFamily: font.headingBold, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line },
  line: { marginTop: space.sm, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  road: { height: 10, marginTop: 18, marginBottom: 14, borderRadius: 5, backgroundColor: openNotes.road },
  roadLate: { backgroundColor: openNotes.roadLate },
  fill: { height: 10, borderRadius: 5, backgroundColor: openNotes.sun },
  fillLate: { backgroundColor: openNotes.lateFill },
  finish: { position: 'absolute', top: (10 - FINISH) / 2, width: FINISH, height: FINISH, marginLeft: -FINISH / 2, borderRadius: FINISH / 2, borderWidth: 4, borderColor: color.teal, backgroundColor: openNotes.sun },
  ends: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: space.md, rowGap: space.xs },
  end: { maxWidth: '100%' },
  label: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  value: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line, ...numerals },
});
