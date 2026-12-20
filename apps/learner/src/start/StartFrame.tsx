import { color, font, space, type } from '@skillrx/tokens';
import { Button, RxMark, Screen, useLayout } from '@skillrx/ui';
import { Redirect, router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FrameTop } from '../onboarding/FrameTop';
import { useOnboarding } from '../onboarding/useOnboarding';
import { useSession } from '../session/context';
import { LeaveStart } from './LeaveStart';
import { StepBar } from './StepBar';

interface Props {
  /** 1-3: the step bar; null: no bar (saving the plan). */
  step: number | null;
  /** Where ← goes; none on the opening, which has the brand and "I have an account" instead. */
  onBack?: () => void;
  /** The web's dark panel (PlanAside). */
  aside: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}

/**
 * The frame of the opening (boards OP1-OP16): phone edge to edge, tablet one 600-point column, web the column beside
 * the dark panel that holds her plan. The opening carries the brand and "I have an account"; every later step the same
 * header: ←, three bars, "Step N of 3". The column keeps one top edge on every step, so nothing jumps.
 */
export function StartFrame({ step, onBack, aside, footer, children }: Props) {
  const { layoutClass, asideWidth } = useLayout('form', true);
  const rail = asideWidth > 0;
  // Signed in already (a new number met at "I have an account", OP17): the way out is signing out, asked first.
  const signedIn = useSession().status === 'signedIn';
  const [leaving, setLeaving] = useState(false);
  // A doctor whose plan is saved never sees the opening (Back, a link, a reload): her plan is on Today.
  const { load } = useOnboarding();
  const planned = signedIn && load.state === 'ready' && !!load.data.profile?.completedAt;
  const account = signedIn ? (
    <Button variant="link" size="md" label="Sign out" onPress={() => setLeaving(true)} />
  ) : (
    <Button variant="link" size="md" label="I have an account" onPress={() => router.push('/sign-in')} />
  );
  const top = onBack ? (
    <FrameTop onBack={onBack}>{step && layoutClass === 'phone' ? <StepBar step={step} /> : null}</FrameTop>
  ) : (
    <View style={styles.top}>
      {rail ? <View /> : (
        <View style={styles.brand}>
          <RxMark size={32} />
          <Text style={styles.name}>SkillRx</Text>
        </View>
      )}
      {account}
    </View>
  );
  const leave = leaving && !onBack ? <LeaveStart onStay={() => setLeaving(false)} /> : null;
  if (planned) return <Redirect href="/today" />;
  return (
    <Screen kind="form" card aside={aside} footer={footer}>
      {top}
      {leave}
      {onBack && step && layoutClass !== 'phone' ? <View style={styles.bar}><StepBar step={step} /></View> : null}
      {children}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  name: { color: color.ink, fontFamily: font.headingBold, fontSize: type.lead.size },
  bar: { marginTop: space.lg },
});
