import { color, font, radius, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';

/** The five setup steps, in the order the doctor meets them (boards "Sign in (web)", "Onboarding (web)"). */
export const SETUP_STEPS = ['Sign in with WhatsApp', 'Where you stand', 'Your goal and daily time', 'Your first topic', 'Reminder'] as const;

/**
 * The dark side panel on web: what setting up involves, with the steps before `current` ticked. From the stage step
 * on it also shows what a note looks like (board "Onboarding (web)").
 */
export function SetupAside({ current }: { current: number }) {
  return (
    <View style={styles.panel}>
      <View style={styles.brand}>
        <View style={styles.mark}><Text style={styles.markText}>Rx</Text></View>
        <Text style={styles.name}>SkillRx</Text>
      </View>
      <View style={styles.intro}>
        <Text accessibilityRole="header" style={styles.title}>Let's set up your path.</Text>
        <Text style={styles.lede}>Two minutes, then your first topic. You can change any answer later.</Text>
      </View>
      <View style={styles.steps}>
        {SETUP_STEPS.map((s, i) => {
          const state = i < current ? 'done' : i === current ? 'active' : 'next';
          return (
            <View key={s} style={styles.step} accessibilityLabel={`${s}${state === 'done' ? ', done' : state === 'active' ? ', current step' : ''}`}>
              <View style={[styles.dot, styles[state]]}>{state === 'done' ? <Text style={styles.tick}>✓</Text> : null}</View>
              <Text style={[styles.stepText, state === 'active' && styles.stepActive, state === 'done' && styles.stepDone]}>{s}</Text>
            </View>
          );
        })}
      </View>
      {current > 0 ? (
        <>
          <View style={styles.fill} />
          <View style={styles.sample}>
            <Text style={styles.sampleLabel}>What your notes look like</Text>
            <View style={styles.pearl}>
              <Text style={styles.pearlLabel}>Pearl</Text>
              <Text style={styles.pearlText}>Fever spikes + salmon rash + ferritin in the thousands: think adult Still's.</Text>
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
  mark: { width: 36, height: 36, borderRadius: 11, backgroundColor: color.teal, alignItems: 'center', justifyContent: 'center' },
  markText: { color: color.onAccent, fontFamily: font.headingBold, fontSize: type.caption.size },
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
