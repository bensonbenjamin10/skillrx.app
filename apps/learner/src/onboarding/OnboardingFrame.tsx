import { color, font, radius, space, type } from '@skillrx/tokens';
import { Screen } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FrameTop } from './FrameTop';
import { SETUP_STEPS, SetupAside } from './SetupAside';

interface Props {
  /** 1–4: where you stand, your goal, first topic, reminder (SETUP_STEPS). */
  step: number;
  onBack?: () => void;
  children: ReactNode;
  /** The step's main actions: pinned under the screen on phones, under the content on tablet and web. */
  footer?: ReactNode;
}

/**
 * The frame every setup step shares, like sign-in's, and one step model at every size (round 2, A08): four steps, sign-in
 * not counted, "Step N of 4" under the ← at the top. Phone edge to edge; tablet the same column on a white card under
 * the brand row; web the same column beside the dark side panel, which names the four steps and ticks those done.
 */
export function OnboardingFrame({ step, onBack, children, footer }: Props) {
  const total = SETUP_STEPS.length;
  return (
    <Screen kind="chat" card aside={<SetupAside current={step - 1} />} footer={footer}>
      <FrameTop onBack={onBack}>
        <View style={styles.progress} accessibilityRole="progressbar" accessibilityLabel={`Step ${step} of ${total}`}>
          <View style={styles.track}>
            <View style={[styles.fillBar, { width: `${(step / total) * 100}%` }]} />
          </View>
          <Text style={styles.count}>Step {step} of {total}</Text>
        </View>
      </FrameTop>
      {children}
    </Screen>
  );
}

const styles = StyleSheet.create({
  progress: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  track: { flex: 1, height: 4, borderRadius: 2, backgroundColor: color.line, overflow: 'hidden' },
  fillBar: { height: 4, backgroundColor: color.teal, borderRadius: radius.sm },
  count: { fontFamily: font.ui, fontSize: type.small.size, color: color.muted },
});
