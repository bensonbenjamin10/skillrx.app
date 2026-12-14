import { ApiCallError } from '@skillrx/api-client';
import type { WeeksPreview, WeeksSettingsBody, WeeksWritten } from '@skillrx/contracts';
import { WEEKS_MAX_ENTRIES } from '@skillrx/contracts';
import { color, font, type } from '@skillrx/tokens';
import { Screen } from '@skillrx/ui';
import { router } from 'expo-router';
import { type ComponentRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSubscribe } from '../../checkout/useSubscribe';
import { leaveApplied } from '../../me/weeks/useWeeksWrite';
import { PlansSheet } from '../../meter/PlansSheet';
import { usePageTitle } from '../../nav/usePageTitle';
import { network } from '../../network/status';
import { FrameTop } from '../../onboarding/FrameTop';
import { StateView } from '../../onboarding/StateView';
import { useSession } from '../../session/context';
import { daysGrid, stepNumber, tooManyDays, weeksAvailable } from './flow';
import { PlanInPanel } from './inPanel';
import { PlanFrame } from './PlanFrame';
import { PlanQuestion } from './PlanQuestion';
import { PreviewStep } from './PreviewStep';
import { type PlanStart, usePlanFlow } from './usePlanFlow';
import { previewFailure } from './usePreview';
import { QuestionFooter } from './QuestionFooter';
import { QuestionRx } from './QuestionRx';
import { SayPart } from './SayPart';
import { useSay } from './useSay';

const leave = () => (router.canGoBack() ? router.back() : router.replace('/path'));
const FIRST_WEEKS = 3;

/** Plan with Rx on the Path, in the panel beside it or the sheet over it: how it closes, hands back an applied change, and shows its preview on the rail. */
export interface PlanPanelHost {
  /** Beside the Path (a landscape tablet, the web) or in a sheet over it (an upright tablet). */
  place: 'panel' | 'sheet';
  onClose: () => void;
  onApplied: (w: WeeksWritten) => void;
  onPreview: (p: WeeksPreview | null) => void;
}

export type Applying = { state: 'idle' } | { state: 'busy' } | { state: 'failed'; text: string; cause: 'offline' | 'moved' | 'stale' | 'other' | 'plans' };

/** The browser tab's name on a screen of its own; beside the Path the page keeps its own (review L). */
function ScreenTitle() {
  usePageTitle('Plan with Rx');
  return null;
}

/**
 * Plan with Rx (boards PlanAsk*, PlanPreviewPhone, PlanStates; D-53, D-67): three questions, then what would change,
 * then Apply. Rx only proposes; the doctor applies (ADR-0018). Every sentence is the server's preview; the app adds
 * the questions, the headings and the buttons. Nothing acts on an answer to an earlier question (`fresh`). Apply goes
 * back to where she came from, which says "Your weeks are changed." with Undo.
 */
export function PlanWithRxScreen({ start, panel }: { start: PlanStart; panel?: PlanPanelHost }) {
  // Opened beside the Path or in the sheet over it, the flow takes the focus, named, so a keyboard and a screen reader
  // land in it (review M3; P6 review M1: the web's modal only traps focus at the next focus event).
  const region = useRef<ComponentRef<typeof View>>(null);
  useEffect(() => {
    if (!panel || Platform.OS !== 'web') return;
    const focus = () => (region.current as unknown as { focus?: () => void } | null)?.focus?.();
    // In the sheet, after the modal has put its content in the page, or the modal's own trap takes it to the scrim.
    if (panel.place === 'panel') return void focus();
    const t = setTimeout(focus, 50);
    return () => clearTimeout(t);
  }, [panel]);
  const flow = <PlanFlow start={start} panel={panel} />;
  return (
    <PlanInPanel.Provider value={panel ? panel.place : 'screen'}>
      {panel ? (
        <View ref={region} role="region" aria-label="Plan with Rx" tabIndex={-1} style={panel.place === 'panel' ? styles.region : styles.inSheet}>
          {flow}
        </View>
      ) : (
        <>
          <ScreenTitle />
          {flow}
        </>
      )}
    </PlanInPanel.Provider>
  );
}

function PlanFlow({ start, panel }: { start: PlanStart; panel?: PlanPanelHost }) {
  const close = panel ? panel.onClose : leave;
  const { client } = useSession();
  const f = usePlanFlow(start);
  const say = useSay();
  // She came to the preview or to question 2 by what she typed: "Change what I said" and Back return to it.
  const [bySay, setBySay] = useState(false);
  const [draft, setDraft] = useState<WeeksSettingsBody | null>(null);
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
  // Escape closes the panel beside the Path, as ✕ does (review L), unless the plans sheet is over it.
  useEffect(() => {
    const doc = (globalThis as { document?: { addEventListener: (t: string, f: (e: { key: string }) => void) => void; removeEventListener: (t: string, f: (e: { key: string }) => void) => void } }).document;
    if (panel?.place !== 'panel' || Platform.OS !== 'web' || !doc || plans) return;
    const onKey = (e: { key: string }) => e.key === 'Escape' && panel.onClose();
    doc.addEventListener('keydown', onKey);
    return () => doc.removeEventListener('keydown', onKey);
  }, [panel, plans]);
  const plansSheet = <PlansSheet open={plans} reason="browse" meter={null} onClose={() => setPlans(false)} subscribe={subscribe} />;
  // Beside the Path, the preview that is on screen marks the weeks it would change on the rail (board PlanTablet).
  const onRail = f.step === 'final' && f.preview.state === 'ready' && f.preview.fresh && f.preview.preview.changed ? f.preview.preview : null;
  const onPreview = panel?.onPreview;
  useEffect(() => {
    onPreview?.(onRail);
  }, [onPreview, onRail]);
  useEffect(() => () => onPreview?.(null), [onPreview]);

  if (f.load.state !== 'ready' || !f.weeks || !options) {
    const state = f.load.state === 'ready' ? <Text style={styles.lede}>Your weeks start once your goal is set.</Text> : <StateView error={f.load.state === 'failed' ? f.load.message : null} onRetry={f.retry} />;
    return panel ? (
      <PlanFrame title="Plan with Rx" mark step={null} onClose={close}>
        {state}
      </PlanFrame>
    ) : (
      <Screen kind="form" card>
        <FrameTop onBack={close} />
        {state}
      </Screen>
    );
  }

  const ready = f.preview.state === 'ready' ? f.preview : null;
  const p = ready?.preview ?? null;
  const fresh = !!ready?.fresh;
  const failed = f.preview.state === 'failed' ? f.preview : null;
  // A pick that went (WEEKS_STALE): back to question 3 with nothing picked first (review M2).
  const pickAgain = () => {
    f.setFirst(null);
    f.setStep('first');
  };

  if (f.step === 'say')
    return (
      <SayPart
        flow={f}
        say={say}
        examples={options.examples}
        draft={draft}
        onMoved={() => setBySay(true)}
        onQuestions={() => {
          setBySay(false);
          setDraft(null);
        }}
        onClose={close}
        onGoal={() => {
          close();
          // Your goal is the switch sheet on the Path (`?goal=1` opens it).
          // One modal at a time: the sheet over the Path goes before Your goal comes (an iPad's modals).
          setTimeout(() => router.navigate({ pathname: '/path', params: { goal: '1' } }), panel?.place === 'panel' ? 0 : Platform.OS === 'ios' ? 400 : 50);
        }}
      />
    );

  if (f.step === 'final') {
    const apply = async () => {
      if (!p || !fresh) return;
      setApplying({ state: 'busy' });
      try {
        const w = await client.path.putWeeks({ settings: p.settings, version: p.version });
        // Beside the Path the page says it, with Undo; a screen of its own leaves it for the page it goes back to.
        if (panel) return panel.onApplied(w);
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
        minutes={bySay ? (p?.settings.days[0]?.minutes ?? null) : f.minutes}
        onClose={close}
        onApply={() => void apply()}
        onRetry={f.previewAgain}
        onStartOver={() => {
          setApplying({ state: 'idle' });
          // What she said is read again over the plan as it now stands: back to the box with her words (review M3).
          if (bySay) {
            setDraft(null);
            say.again();
            f.readAgain();
            return f.setStep('say');
          }
          f.startOver();
        }}
        onPickAgain={() => {
          setApplying({ state: 'idle' });
          pickAgain();
        }}
        onPlans={() => setPlans(true)}
        onTakeAlternative={(s) => f.setChosen(s)}
        onChangeWhatISaid={() => {
          if (bySay) {
            setDraft(p ? p.settings : null);
            return f.setStep('say');
          }
          f.setStep(start.kind === 'first' || !f.days.length ? 'first' : 'days');
        }}
        sheet={plansSheet}
      />
    );
  }

  const n = stepNumber(f.step);
  // Opened from the Path, question 1 goes back to what she types; question 2 reached by what she typed does too.
  const toSay = start.kind === 'days' && (f.step === 'days' || (bySay && f.step === 'minutes'));
  const leaves = !toSay && (f.step === 'days' || (start.kind === 'first' && f.step === 'first'));
  const back = () => (toSay ? f.setStep('say') : leaves ? close() : f.setStep(f.step === 'first' ? 'minutes' : 'days'));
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
  region: { flex: 1, outlineStyle: 'none' } as object,
  inSheet: { flexShrink: 1, minHeight: 0, outlineStyle: 'none' } as object,
  lede: { fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.textSecondary },
});
