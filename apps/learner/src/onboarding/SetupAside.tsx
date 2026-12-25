import { color, font, radius, space, type } from '@skillrx/tokens';
import { RxMark } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { asideWords } from './asideWords';

/**
 * The four setup steps after sign-in, in the order the doctor meets them, the same four the phone and tablet count
 * ("Step 1 of 4"; round 2, A08). Sign-in is not a step: it is behind the doctor once these begin.
 */
export const SETUP_STEPS = ['Where you stand', 'Your goal', 'First topic', 'Reminder'] as const;

/**
 * The dark side panel on web: what setting up involves, with the steps before `current` (an index into SETUP_STEPS)
 * ticked. On sign-in (`current` null) no step has begun. From the first step on it also shows what a note looks like
 * (board "Onboarding (web)"). It stays through the first topic and the reminder.
 */
export function SetupAside({ current }: { current: number | null }) {
  return (
    <View style={styles.panel}>
      <View style={styles.brand}>
        <RxMark size={32} />
        <Text style={styles.name}>SkillRx</Text>
      </View>
      <View style={styles.intro}>
        <Text accessibilityRole="header" style={styles.title}>{asideWords(current).title}</Text>
        <Text style={styles.lede}>{asideWords(current).lede}</Text>
      </View>
      <View style={styles.steps}>
        {SETUP_STEPS.map((s, i) => {
          const state = current === null ? 'next' : i < current ? 'done' : i === current ? 'active' : 'next';
          return (
            <View key={s} style={styles.step} accessibilityLabel={`${s}${state === 'done' ? ', done' : state === 'active' ? ', current step' : ''}`}>
              <View style={[styles.dot, styles[state]]}>{state === 'done' ? <Text style={styles.tick}>✓</Text> : null}</View>
              <Text style={[styles.stepText, state === 'active' && styles.stepActive, state === 'done' && styles.stepDone]}>{s}</Text>
            </View>
          );
        })}
      </View>
      {current !== null ? (
        <>
          <View style={styles.fill} />
          <View style={styles.sample}>
            <Text style={styles.sampleLabel}>What your notes look like</Text>
            <View style={styles.pearl}>
              <Text style={styles.pearlLabel}>Pearl</Text>
              <Text style={styles.pearlText}>Fever spikes + salmon rash + ferritin in the thousands: think adult Still’s.</Text>
            </View>
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1, backgroundColor: color.ink, paddingVertical: 40, paddingHorizontal: 48, gap: 28 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  name: { color: color.onAccent, fontFamily: font.headingBold, fontSize: type.lead.size },
  intro: { gap: space.md, marginTop: space.xxl },
  title: { color: color.onAccent, fontFamily: font.heading, fontSize: type.display.size, lineHeight: type.display.line },
  lede: { color: color.asideText, fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line },
  steps: { gap: space.lg },
  step: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  dot: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  done: { backgroundColor: color.teal },
  active: { borderWidth: 2, borderColor: color.asideActive },
  next: { borderWidth: 1.5, borderColor: color.asideLine },
  tick: { color: color.onAccent, fontFamily: font.ui, fontSize: type.small.size },
  stepText: { fontFamily: font.ui, fontSize: type.label.size, color: color.asideMuted },
  stepActive: { color: color.onAccent },
  stepDone: { color: color.asideText },
  fill: { flex: 1 },
  sample: { backgroundColor: color.page, borderRadius: radius.xl - 2, padding: space.lg, gap: space.sm },
  sampleLabel: { fontFamily: font.ui, fontSize: type.small.size, color: color.muted },
  pearl: { borderLeftWidth: 3, borderLeftColor: color.teal, paddingLeft: 10 },
  pearlLabel: { fontFamily: font.uiSemibold, fontSize: type.small.size, color: color.tealText },
  pearlText: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
});
