import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { RxMark, Screen, useLayout } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SETUP_STEPS, SetupAside } from './SetupAside';

/**
 * The frame every onboarding step shares, like sign-in's: phone edge to edge with the step bar on top (boards
 * "Where you stand", "Goal"); tablet the same column on a white card under the brand bar; web the dark side panel
 * with the steps so far ticked (board "Onboarding (web)"). `step` indexes SETUP_STEPS.
 *
 * The phone and tablet count starts at this screen: sign-in is behind the doctor, so the stage step is "Step 1 of 4",
 * never a "Step 2" that reads as a missed one. `onBack` (a step with one before it) draws ← on phones and Back on the
 * tablet's brand bar, as sign-in does.
 */
export function OnboardingFrame({ step, onBack, children }: { step: number; onBack?: () => void; children: ReactNode }) {
  const { layoutClass } = useLayout('chat', true);
  const total = SETUP_STEPS.length - 1;
  const n = step; // SETUP_STEPS[0] is sign-in, already done
  return (
    <Screen kind="chat" card aside={<SetupAside current={step} />}>
      {layoutClass === 'tablet' ? (
        <View style={styles.bar}>
          <View style={styles.brand}>
            <RxMark size={32} />
            <Text style={styles.name}>SkillRx</Text>
          </View>
          {onBack ? (
            <Pressable accessibilityRole="button" onPress={onBack} style={styles.hit}>
              <Text style={styles.backText}>Back</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
      {layoutClass === 'desktop' ? (
        <View style={styles.desktopTop} />
      ) : (
        <View style={styles.progress} accessibilityRole="progressbar" accessibilityLabel={`Step ${n} of ${total}`}>
          {layoutClass === 'phone' && onBack ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={onBack} style={[styles.hit, styles.arrow]}>
              <Text style={styles.arrowText}>←</Text>
            </Pressable>
          ) : null}
          <View style={styles.track}>
            <View style={[styles.fillBar, { width: `${(n / total) * 100}%` }]} />
          </View>
          <Text style={styles.count}>Step {n} of {total}</Text>
        </View>
      )}
      {children}
    </Screen>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: space.xxl },
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  hit: { minHeight: touchTarget, minWidth: touchTarget, justifyContent: 'center' },
  backText: { color: color.tealText, fontFamily: font.uiSemibold, fontSize: type.label.size },
  arrow: { marginLeft: -10, alignItems: 'center' },
  arrowText: { color: color.ink, fontSize: type.title.size },
  name: { color: color.ink, fontFamily: font.headingBold, fontSize: type.lead.size },
  desktopTop: { height: 32 },
  progress: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.sm },
  track: { flex: 1, height: 4, borderRadius: 2, backgroundColor: color.line, overflow: 'hidden' },
  fillBar: { height: 4, backgroundColor: color.teal, borderRadius: radius.sm },
  count: { fontFamily: font.ui, fontSize: type.small.size, color: color.muted },
});
