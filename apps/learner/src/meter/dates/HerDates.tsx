import type { DailyMinutes, PlanFinishes } from '@skillrx/contracts';
import { color, font, openNotes, radius, space, touchTarget, type } from '@skillrx/tokens';
import { radioKeys, useSheetLayout } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FinishRoad, ROAD_HEIGHT } from './FinishRoad';

interface Props {
  /** Null: still coming; its shape is drawn at the same height. */
  dates: PlanFinishes | null;
  minutes: DailyMinutes | null;
  onChoose: (m: DailyMinutes) => void;
  /** A payment is on its way: the time she sent with it stands. */
  locked: boolean;
}

/**
 * The top of the Plans page (R1-301): what free reading comes to for this doctor, her road to the exam, and the
 * daily times a plan can hold. Every date and sentence is the server's.
 */
export function HerDates({ dates, minutes, onChoose, locked }: Props) {
  const d = useSheetLayout();
  const wide = d.kind === 'dialog';
  const pad = { paddingHorizontal: d.gutter };
  if (!dates || !minutes)
    return (
      <View style={[styles.paper, pad]} accessibilityRole="progressbar" accessibilityLabel="Working out your dates">
        <View style={[styles.head, wide && styles.headWide]}>
          <View style={[styles.bone, styles.boneTitle]} />
          <View style={[styles.bone, styles.boneLine]} />
        </View>
        <View style={styles.boneRoad}>
          <View style={styles.bone} />
        </View>
        <View style={styles.times} />
      </View>
    );
  const at = dates.withPlan.find((m) => m.minutes === minutes) ?? dates.withPlan[0]!;
  return (
    <View style={[styles.paper, pad]}>
      <View style={[styles.head, wide && styles.headWide]}>
        <Text accessibilityRole="header" style={[styles.title, wide && styles.titleWide]}>{dates.title}</Text>
        <Text style={[styles.line, wide && styles.lineWide]} accessibilityLiveRegion="polite">{at.line}</Text>
      </View>
      <FinishRoad finishes={dates} minutes={at.minutes} width={d.width - d.gutter * 2} />
      <View style={styles.times} accessibilityRole="radiogroup" accessibilityLabel="Minutes a day with a plan">
        <Text style={styles.with}>With a plan</Text>
        {dates.withPlan.map((m) => {
          const on = m.minutes === at.minutes;
          return (
            <Pressable
              key={m.minutes}
              accessibilityRole="radio"
              disabled={locked}
              accessibilityState={{ checked: on, disabled: locked }}
              aria-checked={on}
              accessibilityLabel={`${m.minutes} minutes a day`}
              onPress={() => onChoose(m.minutes)}
              {...radioKeys(() => locked || onChoose(m.minutes), on)}
              style={({ pressed }) => [styles.time, on && styles.timeOn, pressed && styles.pressed, locked && !on && styles.pressed]}
            >
              <Text style={[styles.timeText, on && styles.timeTextOn]}>{m.minutes} min</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  paper: { backgroundColor: openNotes.night[1], paddingBottom: space.lg, gap: space.lg, borderBottomWidth: 1, borderBottomColor: openNotes.sand },
  // Room for two lines of title and two of the sentence, so another time never moves the road under her finger.
  head: { gap: 6, minHeight: type.paneTitle.line * 2 + 6 + type.label.line * 2 },
  headWide: { minHeight: type.pageTitle.line * 2 + 6 + type.body.line },
  title: { fontFamily: font.headingBold, fontSize: type.paneTitle.size, lineHeight: type.paneTitle.line, color: color.ink, paddingRight: 40 },
  titleWide: { fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line },
  line: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  lineWide: { fontSize: type.body.size, lineHeight: type.body.line },
  times: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.sm, minHeight: touchTarget },
  with: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  time: { minHeight: touchTarget, minWidth: 66, paddingHorizontal: space.md, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill, borderWidth: 1.5, borderColor: openNotes.sand, backgroundColor: color.surface },
  timeOn: { backgroundColor: color.ink, borderColor: color.ink },
  timeText: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  timeTextOn: { color: color.onAccent },
  pressed: { opacity: 0.7 },
  bone: { height: 5, borderRadius: radius.xs, backgroundColor: openNotes.sand },
  boneTitle: { width: '80%', height: type.paneTitle.size },
  boneLine: { width: '55%', height: type.label.size },
  boneRoad: { height: ROAD_HEIGHT, justifyContent: 'center' },
});
