import { color, font, space, type } from '@skillrx/tokens';
import { Button, Screen, StatusStrip } from '@skillrx/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FrameTop } from '../../onboarding/FrameTop';
import { StateView } from '../../onboarding/StateView';
import { useSession } from '../../session/context';
import { Group } from './Group';
import { leaveSetToDelete } from './hold';
import { PlanNotice } from './PlanNotice';
import { useDeleteAccount } from './useDeleteAccount';
import { ADMIN_STRIP, askLede, askPlanNote, changeMindLine, DELETED_LINES, KEPT_LINE, setPlanStrip } from './words';

// No history (the web address): Welcome, which sends the doctor to their own step; never Today before setup.
const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

/**
 * Me → Delete my account (boards DeleteAsk*, DeleteStates; D-55, ADR-0019): says what happens before any button, then
 * one red button and "Not now". No second confirm: the 30 days are the safety net. In the Reminder screen's frame:
 * edge to edge on phones (the buttons follow the words), a card on tablets and the web, with the brand beside ←.
 */
export function DeleteAccountScreen() {
  const { signOut } = useSession();
  const { load, retry, ask, asking } = useDeleteAccount();
  const [problem, setProblem] = useState<string | null>(null);
  const [duties, setDuties] = useState(false);

  if (load.state !== 'ready')
    return (
      <Screen kind="form" card>
        <FrameTop onBack={back} brand />
        <StateView error={load.state === 'failed' ? load.message : null} onRetry={retry} />
      </Screen>
    );

  const { deletion } = load;
  const blocked = deletion.duties || duties;
  const dueOn = deletion.request?.dueOn ?? deletion.wouldBeDueOn;
  const tap = async () => {
    setProblem(null);
    const end = await ask();
    if (end.kind === 'asked') {
      // The session is already revoked on the server: show the date first, then forget the session on this device.
      const plan = deletion.plan;
      leaveSetToDelete({ dueOn: end.dueOn, planStrip: setPlanStrip(plan), store: plan?.store ?? null });
      router.replace('/account-set-to-delete');
      void signOut({ accountGone: true }).catch(() => undefined);
    } else if (end.kind === 'duties') setDuties(true);
    else if (end.kind === 'gone') void signOut({ accountGone: true }).catch(() => undefined);
    else setProblem(end.message);
  };

  const footer = (
    <View style={styles.footer}>
      {problem ? <Text style={styles.error} accessibilityRole="alert">{problem}</Text> : null}
      <Button
        label={asking ? 'Signing you out…' : 'Delete my account'}
        colors={{ accent: color.danger }}
        busy={asking}
        disabled={blocked}
        onPress={() => void tap()}
      />
      <Button label="Not now" variant="link" onPress={back} disabled={asking} />
    </View>
  );
  return (
    <Screen kind="form" card footer={footer} pinFooter={false}>
      <FrameTop onBack={back} backDisabled={asking} brand />
      <Text accessibilityRole="header" style={styles.h1}>Delete your account?</Text>
      <Text style={styles.lede}>{askLede(deletion.windowDays, dueOn)}</Text>
      <PlanNotice note={askPlanNote(deletion.plan)} store={deletion.plan?.store ?? null} />
      <Group title="What is deleted" lines={DELETED_LINES} />
      <Group title="What we keep" text={KEPT_LINE} />
      <Group title="If you change your mind" text={changeMindLine(dueOn)} />
      {blocked ? (
        <View style={styles.strip}>
          <StatusStrip text={ADMIN_STRIP} />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: { marginTop: space.lg, fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, letterSpacing: -0.3, color: color.ink },
  lede: { marginTop: space.sm, fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.textSecondary },
  strip: { marginTop: space.xl },
  footer: { gap: 6 },
  error: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.danger, textAlign: 'center' },
});
