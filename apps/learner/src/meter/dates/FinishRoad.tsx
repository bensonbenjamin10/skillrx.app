import type { PlanFinishes } from '@skillrx/contracts';
import { color, font, numerals, openNotes, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { RoadPage } from './RoadPage';
import { roadOf, roadSaid } from './roadView';

/** The road's height, kept by its loading shape too. */
export const ROAD_HEIGHT = 172;
const LINE = 104;

/**
 * Her road from today (R1-301): the exam's flag across it, the day a plan would end her notes above the line, the day
 * free reading would under it. One picture to a screen reader, said in words.
 */
export function FinishRoad({ finishes, minutes, width }: { finishes: PlanFinishes; minutes: number; width: number }) {
  const r = roadOf(finishes, minutes, width);
  return (
    <View style={[styles.road, { width }]} accessible accessibilityRole="image" accessibilityLabel={roadSaid(finishes, minutes)}>
      <View style={styles.line}>
        <View style={[styles.gone, { width: r.plan.x }]} />
      </View>
      <View style={styles.now} />
      <View style={[styles.exam, { left: r.exam.x }]} />
      {/* The flag hangs from the exam's line; a long name takes the room before the line instead of leaving the road, and
          past the whole road its name is cut, never its day. */}
      <View style={[styles.top, r.exam.left && styles.topLeft]}>
        <View style={[styles.room, { width: r.exam.left ? width - r.exam.x - 2 : r.exam.x }]} />
        <View style={[styles.flag, r.exam.left ? styles.flagLeft : styles.flagRight, { maxWidth: width }]}>
          <Text style={[styles.flagText, styles.flagName]} numberOfLines={1}>{finishes.exam.name}</Text>
          <Text style={styles.flagText}>{`, ${r.exam.day}`}</Text>
        </View>
      </View>
      <RoadPage top={44} stop={r.plan} words={`${minutes} min`} lit />
      <RoadPage top={120} stop={r.free} words={`${finishes.free.minutes} min, free`} />
    </View>
  );
}

const styles = StyleSheet.create({
  road: { height: ROAD_HEIGHT },
  line: { position: 'absolute', left: 0, right: 0, top: LINE, height: 5, borderRadius: 3, backgroundColor: openNotes.sand },
  gone: { height: 5, borderRadius: 3, backgroundColor: color.ink },
  now: { position: 'absolute', left: 0, top: LINE - 5, width: 15, height: 15, borderRadius: 8, borderWidth: 3, borderColor: openNotes.night[2], backgroundColor: color.ink },
  exam: { position: 'absolute', top: 0, bottom: 0, width: 0, borderLeftWidth: 2, borderStyle: 'dashed', borderColor: color.ink },
  top: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row' },
  topLeft: { flexDirection: 'row-reverse' },
  room: { flexShrink: 1 },
  flagLeft: { borderTopRightRadius: 0, borderBottomRightRadius: 0 },
  flagRight: { borderTopLeftRadius: 0, borderBottomLeftRadius: 0 },
  flagName: { flexShrink: 1 },
  flag: { flexDirection: 'row', flexShrink: 0, borderRadius: 8, backgroundColor: color.ink, paddingVertical: 5, paddingHorizontal: 10 },
  flagText: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, color: color.onAccent, ...numerals },
});
