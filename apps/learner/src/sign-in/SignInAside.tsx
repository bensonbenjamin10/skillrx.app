import { color, font, space } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';

const STEPS = ['Sign in with WhatsApp', 'Where you stand', 'Your goal and daily time', 'Your first topic', 'Reminder'];

/** The dark side panel on web (board "Sign in (web)"): what setting up involves, with sign-in as the current step. */
export function SignInAside() {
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
        {STEPS.map((s, i) => (
          <View key={s} style={styles.step}>
            <View style={[styles.dot, i === 0 ? styles.dotActive : styles.dotIdle]} />
            <Text style={[styles.stepText, i === 0 && styles.stepActive]}>{s}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1, backgroundColor: color.ink, paddingVertical: 40, paddingHorizontal: 48, gap: 28 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: { width: 36, height: 36, borderRadius: 11, backgroundColor: color.teal, alignItems: 'center', justifyContent: 'center' },
  markText: { color: color.onAccent, fontFamily: font.headingBold, fontSize: 13 },
  name: { color: color.onAccent, fontFamily: font.headingBold, fontSize: 20 },
  intro: { gap: space.md, marginTop: space.xxl },
  title: { color: color.onAccent, fontFamily: font.heading, fontSize: 30, lineHeight: 38 },
  lede: { color: color.asideText, fontFamily: font.ui, fontSize: 16, lineHeight: 24 },
  steps: { gap: space.lg },
  step: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  dot: { width: 24, height: 24, borderRadius: 12 },
  dotActive: { borderWidth: 2, borderColor: color.asideActive },
  dotIdle: { borderWidth: 1.5, borderColor: color.asideLine },
  stepText: { fontFamily: font.ui, fontSize: 15, color: color.asideMuted },
  stepActive: { color: color.onAccent },
});
