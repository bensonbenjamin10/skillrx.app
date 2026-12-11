import { color, font, radius, space, type } from '@skillrx/tokens';
import { Screen, useLayout } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SETUP_STEPS, SetupAside } from './SetupAside';

/**
 * The frame every onboarding step shares, like sign-in's: phone edge to edge with the step bar on top (boards
 * "Where you stand", "Goal"); tablet the same column on a white card under the brand bar; web the dark side panel
 * with the steps so far ticked (board "Onboarding (web)"). `step` indexes SETUP_STEPS.
 */
export function OnboardingFrame({ step, children }: { step: number; children: ReactNode }) {
  const { layoutClass } = useLayout('chat', true);
  const total = SETUP_STEPS.length;
  return (
    <Screen kind="chat" card aside={<SetupAside current={step} />}>
      {layoutClass === 'tablet' ? (
        <View style={styles.brand}>
          <View style={styles.mark}><Text style={styles.markText}>Rx</Text></View>
          <Text style={styles.name}>SkillRx</Text>
        </View>
      ) : null}
      {layoutClass === 'desktop' ? (
        <View style={styles.desktopTop} />
      ) : (
        <View style={styles.progress} accessibilityRole="progressbar" accessibilityLabel={`Step ${step + 1} of ${total}`}>
          <View style={styles.track}>
            <View style={[styles.bar, { width: `${((step + 1) / total) * 100}%` }]} />
          </View>
          <Text style={styles.count}>Step {step + 1} of {total}</Text>
        </View>
      )}
      {children}
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginBottom: space.xxl },
  mark: { width: 30, height: 30, borderRadius: 9, backgroundColor: color.teal, alignItems: 'center', justifyContent: 'center' },
  markText: { color: color.onAccent, fontFamily: font.headingBold, fontSize: type.small.size },
  name: { color: color.ink, fontFamily: font.headingBold, fontSize: type.lead.size },
  desktopTop: { height: 32 },
  progress: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.sm },
  track: { flex: 1, height: 4, borderRadius: 2, backgroundColor: color.line, overflow: 'hidden' },
  bar: { height: 4, backgroundColor: color.teal, borderRadius: radius.sm },
  count: { fontFamily: font.ui, fontSize: type.small.size, color: color.muted },
});
