import { color, font, space, type } from '@skillrx/tokens';
import { Button, useOpenLayout } from '@skillrx/ui';
import { router } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { AFTER_STAGE, FIRST_LINE, MOOD } from '../open/moods';
import { OpenLoading } from '../open/OpenLoading';
import { OpenTitle } from '../open/OpenTitle';
import { StageCards } from '../open/StageCards';
import { isClosed } from '../pickers/stages';
import { useSession } from '../session/context';
import { setStartDraft, useStartDraft, type StartDraft } from './draft';
import { LeaveStart } from './LeaveStart';
import { PlanProblem } from './PlanProblem';
import { StartFrame } from './StartFrame';
import { usePublicPlan } from './usePublicPlan';
import { useStartWay } from './useStartWay';

/**
 * Spine steps 1 and 2 (ADR-0034, ADR-0042): the first screen is the first question. The promise says what she gets
 * before her number; "I have an account" goes to sign-in.
 */
export function StageScreen() {
  const draft = useStartDraft();
  // The options come with the default plan; her own plan is asked for from step 2.
  const plan = usePublicPlan({ ...draft, segment: null });
  const signedIn = useSession().status === 'signedIn';
  const { account, leaving, stay } = useStartWay();
  const sheet = useOpenLayout().mode === 'sheet';
  const options = plan.state === 'ready' ? plan.plan.options : (plan.last?.options ?? null);

  // Answers kept from before a stage closed (ADR-0050): it is no longer among the choices, so she is asked again.
  const chosen = !!draft.segment && !(options && isClosed(options, draft.segment));

  const pick = (id: NonNullable<StartDraft['segment']>) => {
    if (id === draft.segment) return;
    const s = options?.segments.find((x) => x.id === id);
    // A new stage asks its own questions: the old specialty, year, exam and date were the old stage's.
    setStartDraft({ segment: id, specialtyId: null, residencyYear: s?.hasResidencyYear ? 1 : null, examId: null, date: null });
  };
  // On a phone the brand and the way to an account take that line.
  const say = sheet ? null : { line: chosen && draft.segment ? AFTER_STAGE[draft.segment] : FIRST_LINE };
  return (
    <StartFrame
      mood={MOOD.stage(chosen)}
      say={say}
      account={account}
      step={1}
      footer={
        <>
          <Button label="Continue" disabled={!chosen} onPress={() => router.navigate('/start/exam')} />
          <Text style={styles.small}>Free to start. No card needed.</Text>
        </>
      }
    >
      <OpenTitle lede={signedIn ? 'Three questions, then your plan.' : 'See your plan before you sign up.'}>Where do you stand?</OpenTitle>
      {leaving ? <LeaveStart onStay={stay} /> : null}
      {options ? (
        <StageCards segments={options.segments} value={draft.segment} onChange={pick} />
      ) : plan.state === 'error' ? (
        <PlanProblem message={plan.message} onRetry={plan.retry} />
      ) : (
        <OpenLoading />
      )}
    </StartFrame>
  );
}

const styles = StyleSheet.create({
  small: { paddingTop: space.xs, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, textAlign: 'center' },
});
