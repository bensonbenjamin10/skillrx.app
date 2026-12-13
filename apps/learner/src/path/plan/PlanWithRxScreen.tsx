import { ApiCallError } from '@skillrx/api-client';
import { color, font, space, type } from '@skillrx/tokens';
import { Button, ButtonRow, Screen, StatusStrip } from '@skillrx/ui';
import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSubscribe } from '../../checkout/useSubscribe';
import { leaveApplied } from '../../me/weeks/useWeeksWrite';
import { PlansSheet } from '../../meter/PlansSheet';
import { usePageTitle } from '../../nav/usePageTitle';
import { network } from '../../network/status';
import { FrameTop } from '../../onboarding/FrameTop';
import { StateView } from '../../onboarding/StateView';
import { useSession } from '../../session/context';
import { daysGrid, stepNumber, weeksAvailable } from './flow';
import { PlanFrame } from './PlanFrame';
import { PlanQuestion } from './PlanQuestion';
import { PreviewBody } from './PreviewBody';
import { type PlanStart, usePlanFlow } from './usePlanFlow';

const close = () => (router.canGoBack() ? router.back() : router.replace('/path'));
const FIRST_WEEKS = 3;

type Applying = { state: 'idle' } | { state: 'busy' } | { state: 'failed'; text: string; moved: boolean };

/**
 * Plan with Rx (boards PlanAsk*, PlanPreviewPhone, PlanStates; D-53, D-67): three questions, then what would change,
 * then Apply. Rx only proposes; the doctor applies (ADR-0018). Every sentence is the server's preview; the app adds
 * the questions, the headings and the buttons. Apply goes back to where she came from, which says "Your weeks are
 * changed." with Undo.
 */
export function PlanWithRxScreen({ start }: { start: PlanStart }) {
  usePageTitle('Plan with Rx');
  const { client } = useSession();
  const f = usePlanFlow(start);
  const [shownWeeks, setShownWeeks] = useState(FIRST_WEEKS);
  const [plans, setPlans] = useState(false);
  const [applying, setApplying] = useState<Applying>({ state: 'idle' });
  const subscribe = useSubscribe(useCallback(() => {
    setPlans(false);
    f.readAgain();
  }, [f]));
  const options = f.weeks?.options ?? null;
  const grid = useMemo(() => (options && f.load.state === 'ready' ? daysGrid(options, shownWeeks, f.load.week) : []), [options, shownWeeks, f.load]);

  if (f.load.state !== 'ready' || !f.weeks || !options)
    return (
      <Screen kind="form" card>
        <FrameTop onBack={close} />
        {f.load.state === 'ready' ? <Text style={styles.lede}>Your weeks start once your goal is set.</Text> : <StateView error={f.load.state === 'failed' ? f.load.message : null} onRetry={f.retry} />}
      </Screen>
    );

  const p = f.preview.state === 'ready' ? f.preview.preview : null;
  const failed = f.preview.state === 'failed' ? f.preview : null;
  const variant = p?.variants && f.minutes !== null ? (p.variants.find((v) => v.minutes === f.minutes) ?? null) : null;

  if (f.step === 'final') {
    const apply = async () => {
      if (!p) return;
      setApplying({ state: 'busy' });
      try {
        const w = await client.path.putWeeks({ settings: p.settings, version: p.version });
        leaveApplied(w);
        close();
      } catch (e) {
        const moved = e instanceof ApiCallError && (e.code === 'PLAN_CHANGED' || e.code === 'WEEKS_STALE');
        setApplying({ state: 'failed', moved, text: !network.online() ? 'You’re offline. Your plan hasn’t changed.' : moved ? 'Your plan changed on another device, so this preview is out of date.' : 'Couldn’t apply. Your plan hasn’t changed.' });
      }
    };
    const busy = applying.state === 'busy';
    const footer =
      applying.state === 'failed' && applying.moved ? (
        <Button label="See the new preview" onPress={() => { setApplying({ state: 'idle' }); f.readAgain(); f.previewAgain(); }} />
      ) : p && !p.changed ? (
        <Button label="Done" variant="secondary" onPress={close} />
      ) : (
        <View style={styles.foot}>
          <Button variant="link" label="Change what I said" onPress={() => f.setStep('days')} disabled={busy} />
          <ButtonRow>
            <Button variant="secondary" label="Keep my plan" onPress={close} disabled={busy} />
            <Button label={applying.state === 'failed' ? 'Try again' : busy ? 'Applying…' : 'Apply'} busy={busy} disabled={!p} onPress={() => void apply()} />
          </ButtonRow>
        </View>
      );
    return (
      <PlanFrame title="Here’s what would change" mark={false} step={null} onClose={close} footer={footer}>
        {applying.state === 'failed' ? <StatusStrip text={applying.text} /> : failed ? <StatusStrip text={failed.text} action={{ label: 'Try again', onPress: f.previewAgain }} /> : null}
        {p ? <PreviewBody preview={p} /> : <Text style={styles.lede}>Rx is working out your weeks…</Text>}
      </PlanFrame>
    );
  }

  const n = stepNumber(f.step);
  const back = () => (f.step === 'days' || (f.step === 'first' && start.kind === 'first') ? close() : f.setStep(f.step === 'first' ? 'minutes' : 'days'));
  const next = () => {
    if (f.step === 'days') return f.setStep('minutes');
    if (f.step === 'minutes') {
      f.setChosen(variant?.settings ?? null);
      return f.setStep('first');
    }
    return f.setStep('final');
  };
  const canNext = f.step === 'days' ? f.days.length > 0 : f.step === 'minutes' ? !!variant && variant.allowed : f.preview.state !== 'loading' || !!p;
  const footer = (
    <ButtonRow>
      <Button variant="secondary" label={n === 1 || (f.step === 'first' && start.kind === 'first') ? 'Cancel' : 'Back'} onPress={back} />
      <Button label={f.step === 'first' ? 'See the change' : 'Next'} disabled={!canNext} onPress={next} />
    </ButtonRow>
  );
  const line = f.step === 'minutes' ? (variant?.line ?? p?.line ?? null) : (p?.line ?? null);
  return (
    <PlanFrame title="Plan with Rx" mark step={n} onClose={close} footer={footer}>
      <PlanQuestion
        flow={f}
        options={options}
        grid={grid}
        onLater={shownWeeks < weeksAvailable(options) ? () => setShownWeeks((w) => w + 4) : null}
        daysLabel={p?.days?.label ?? null}
        start={start}
        line={line}
        working={f.preview.state === 'loading'}
        failed={failed?.text ?? null}
        onRetry={f.previewAgain}
        onPlans={() => setPlans(true)}
      />
      <PlansSheet open={plans} reason="browse" meter={null} onClose={() => setPlans(false)} subscribe={subscribe} />
    </PlanFrame>
  );
}

const styles = StyleSheet.create({
  lede: { fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.textSecondary },
  foot: { gap: space.xs },
});
