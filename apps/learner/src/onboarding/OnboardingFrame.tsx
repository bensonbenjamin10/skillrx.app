import { color, font, radius, space, type } from '@skillrx/tokens';
import { Screen, Toast, useLayout } from '@skillrx/ui';
import { type ReactNode, useEffect, useState } from 'react';
import { takeFlash } from '../states/flash';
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
  /** false: the footer follows the content on phones too (Screen's `pinFooter`). */
  pinFooter?: boolean;
}

/**
 * The frame every setup step shares, like sign-in's, and one step model at every size (round 2, A08): four steps, sign-in
 * not counted. Phone edge to edge and tablet a white card under the brand row, both with "Step N of 4" beside the ← at
 * the top; web the same column (sign-in's width) beside the dark side panel, which names the four steps and ticks those
 * done, so the panel is the web's one progress indicator (round 3, A3-05).
 */
export function OnboardingFrame({ step, onBack, children, footer, pinFooter }: Props) {
  const total = SETUP_STEPS.length;
  const rail = useLayout('chat', true).asideWidth > 0;
  // A line left for the first screen the doctor lands on ("Your account is kept…" after Keep my account): taken once.
  const [flash, setFlash] = useState<string | null>(null);
  useEffect(() => {
    const t = takeFlash();
    if (t) setFlash(t);
  }, []);
  return (
    <Screen kind="chat" card aside={<SetupAside current={step - 1} />} footer={footer} pinFooter={pinFooter} overlay={<Toast text={flash} onDone={() => setFlash(null)} />}>
      <FrameTop onBack={onBack}>
        {rail ? null : <View style={styles.progress} accessibilityRole="progressbar" accessibilityLabel={`Step ${step} of ${total}`}>
          <View style={styles.track}>
            <View style={[styles.fillBar, { width: `${(step / total) * 100}%` }]} />
          </View>
          <Text style={styles.count}>Step {step} of {total}</Text>
        </View>}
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
