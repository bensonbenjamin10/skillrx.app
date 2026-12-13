import { ApiCallError } from '@skillrx/api-client';
import { WEEKS_MAX_ENTRIES } from '@skillrx/contracts';
import { color, font, type } from '@skillrx/tokens';
import { Screen } from '@skillrx/ui';
import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useSubscribe } from '../../checkout/useSubscribe';
import { leaveApplied } from '../../me/weeks/useWeeksWrite';
import { PlansSheet } from '../../meter/PlansSheet';
import { usePageTitle } from '../../nav/usePageTitle';
import { network } from '../../network/status';
import { FrameTop } from '../../onboarding/FrameTop';
import { StateView } from '../../onboarding/StateView';
import { useSession } from '../../session/context';
import { daysGrid, stepNumber, tooManyDays, weeksAvailable } from './flow';
import { PlanFrame } from './PlanFrame';
import { PlanQuestion } from './PlanQuestion';
import { PreviewStep } from './PreviewStep';
import { type PlanStart, usePlanFlow } from './usePlanFlow';
import { previewFailure } from './usePreview';
import { QuestionFooter } from './QuestionFooter';
import { QuestionRx } from './QuestionRx';

const close = () => (router.canGoBack() ? router.back() : router.replace('/path'));
const FIRST_WEEKS = 3;

export type Applying = { state: 'idle' } | { state: 'busy' } | { state: 'failed'; text: string; cause: 'offline' | 'moved' | 'stale' | 'other' | 'plans' };

/**
 * Plan with Rx (boards PlanAsk*, PlanPreviewPhone, PlanStates; D-53, D-67): three questions, then what would change,
 * then Apply. Rx only proposes; the doctor applies (ADR-0018). Every sentence is the server's preview; the app adds
 * the questions, the headings and the buttons. Nothing acts on an answer to an earlier question (`fresh`). Apply goes
 * back to where she came from, which says "Your weeks are changed." with Undo.
 */
export function PlanWithRxScreen({ start }: { start: PlanStart }) {
  usePageTitle('Plan with Rx');
  const { client } = useSession();
  const f = usePlanFlow(start);
  const [shownWeeks, setShownWeeks] = useState(FIRST_WEEKS);
  const [plans, setPlans] = useState(false);
  const [applying, setApplying] = useState<Applying>({ state: 'idle' });
  const readAgain = f.readAgain;
  const subscribe = useSubscribe(
    useCallback(() => {
      setPlans(false);
      setApplying({ state: 'idle' });
      readAgain();
    }, [readAgain]),
  );
  const options = f.weeks?.options ?? null;
  const anchor = f.load.state === 'ready' ? f.load.anchor : null;
  const grid = useMemo(() => (options ? daysGrid(options, shownWeeks, anchor) : []), [options, shownWeeks, anchor]);
  const plansSheet = <PlansSheet open={plans} reason="browse" meter={null} onClose={() => setPlans(false)} subscribe={subscribe} />;

  if (f.load.state !== 'ready' || !f.weeks || !options)
    return (
      <Screen kind="form" card>
        <FrameTop onBack={close} />
        {f.load.state === 'ready' ? <Text style={styles.lede}>Your weeks start once your goal is set.</Text> : <StateView error={f.load.state === 'failed' ? f.load.message : null} onRetry={f.retry} />}
      </Screen>
    );

  const ready = f.preview.state === 'ready' ? f.preview : null;
  const p = ready?.preview ?? null;
  const fresh = !!ready?.fresh;
  const failed = f.preview.state === 'failed' ? f.preview : null;
  // A pick that went (WEEKS_STALE): back to question 3 with nothing picked first (review M2).
  const pickAgain = () => {
    f.setFirst(null);
    f.setStep('first');
  };

  if (f.step === 'final') {
    const apply = async () => {
      if (!p || !fresh) return;
      setApplying({ state: 'busy' });
      try {
        const w = await client.path.putWeeks({ settings: p.settings, version: p.version });
        leaveApplied(w);
        close();
      } catch (e) {
        if (e instanceof ApiCallError && e.code === 'NEEDS_SUBSCRIPTION') return setApplying({ state: 'failed', cause: 'plans', text: 'A longer day needs a subscription. Your plan hasn’t changed.' });
        const why = previewFailure(e, network.online());
        setApplying({ state: 'failed', cause: why.cause, text: why.cause === 'other' ? 'Couldn’t apply. Your plan hasn’t changed.' : why.text });
      }
    };
    return (
      <PreviewStep
        preview={p}
        fresh={fresh}
        failed={failed}
        applying={applying}
        minutes={f.minutes}
        onClose={close}
        onApply={() => void apply()}
        onRetry={f.previewAgain}
        onStartOver={() => {
          setApplying({ state: 'idle' });
          f.startOver();
        }}
        onPickAgain={() => {
          setApplying({ state: 'idle' });
          pickAgain();
        }}
        onPlans={() => setPlans(true)}
        onTakeAlternative={(s) => f.setChosen(s)}
        onChangeWhatISaid={() => f.setStep(start.kind === 'first' || !f.days.length ? 'first' : 'days')}
        sheet={plansSheet}
      />
    );
  }

  const n = stepNumber(f.step);
  const leaves = f.step === 'days' || (start.kind === 'first' && f.step === 'first');
  const back = () => (leaves ? close() : f.setStep(f.step === 'first' ? 'minutes' : 'days'));
  const variant = fresh && p?.variants && f.minutes !== null ? (p.variants.find((v) => v.minutes === f.minutes) ?? null) : null;
  const tooMany = f.step === 'days' && tooManyDays(f.days, WEEKS_MAX_ENTRIES);
  const next = () => {
    if (f.step === 'days') return f.setStep('minutes');
    if (f.step === 'minutes') {
      f.setChosen(variant?.settings ?? null);
      return f.setStep('first');
    }
    return f.setStep('final');
  };
  const canNext = f.step === 'days' ? f.days.length > 0 && !tooMany : f.step === 'minutes' ? !!variant && variant.allowed : true;
  // At question 2 the chosen chip's own line; while its answer is on its way, the last words stay.
  const shownVariant = p?.variants && f.minutes !== null ? p.variants.find((v) => v.minutes === f.minutes) : null;
  // With nothing picked at question 2 Rx says nothing, as at question 1 (design pass, 14 Dec).
  const line = f.step === 'minutes' ? (shownVariant?.line ?? null) : (p?.line ?? null);
  const quiet = f.step === 'minutes' && f.minutes === null;
  return (
    <PlanFrame
      title="Plan with Rx"
      mark
      step={n}
      onClose={close}
      footer={<QuestionFooter backLabel={leaves ? 'Cancel' : 'Back'} nextLabel={f.step === 'first' ? 'See the change' : 'Next'} canNext={canNext} onBack={back} onNext={next} />}
      below={
        <QuestionRx
          line={line}
          working={!quiet && (f.preview.state === 'loading' || (!!ready && !fresh))}
          failed={failed?.text ?? null}
          onRetry={failed?.cause === 'moved' ? f.startOver : failed?.cause === 'stale' ? pickAgain : f.previewAgain}
          tooMany={tooMany}
        />
      }
    >
      <PlanQuestion
        flow={f}
        options={options}
        grid={grid}
        onLater={shownWeeks < weeksAvailable(options, anchor) ? () => setShownWeeks((w) => w + 4) : null}
        daysLabel={p?.days?.label ?? null}
        start={start}
        onPlans={() => setPlans(true)}
      />
      {plansSheet}
    </PlanFrame>
  );
}

const styles = StyleSheet.create({
  lede: { fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.textSecondary },
});
