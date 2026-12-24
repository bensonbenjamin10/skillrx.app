import type { PreviewWeeksBody, WeekMinutes, Weeks, WeeksFirst, WeeksOccasion, WeeksSettings } from '@skillrx/contracts';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { onboardingError } from '../../onboarding/errors';
import { useSession } from '../../session/context';
import { anchorOf, asEntries, datesOf, type PlanStep, type WeekAnchor, withFirst } from './flow';
import { usePreview } from './usePreview';

/** Where Plan with Rx starts: Today's "Change this" (what she types, then question 1 if she prefers), a day row's Change (question 2), Read first's (3). */
export type PlanStart = { kind: 'days' } | { kind: 'row'; from: string; to: string } | { kind: 'first' };

type Load = { state: 'loading' } | { state: 'failed'; message: string } | { state: 'ready'; weeks: Weeks | null; anchor: WeekAnchor | null };

/**
 * The state of Plan with Rx: the doctor's settings as they stand (read once), the answers so far, and Rx's answer to
 * the question on screen. Every proposal is the whole settings: the days picked set to the minutes chosen (the
 * server's own `variants`), with what is first.
 */
export function usePlanFlow(start: PlanStart) {
  const { client } = useSession();
  const [load, setLoad] = useState<Load>({ state: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [step, setStep] = useState<PlanStep>(start.kind === 'row' ? 'minutes' : start.kind === 'first' ? 'first' : 'say');
  const [days, setDays] = useState<string[]>(start.kind === 'row' ? datesOf(start) : []);
  const [minutes, setMinutes] = useState<WeekMinutes | null>(null);
  const [chosen, setChosen] = useState<WeeksSettings | null>(null);
  const [first, setFirst] = useState<WeeksFirst | null | undefined>(undefined);
  const [previewAttempt, setPreviewAttempt] = useState(0);
  // How Rx named what she said ("nights"): sent back with each preview of those settings so the words stay hers.
  const [occasion, setOccasion] = useState<WeeksOccasion | null>(null);

  useEffect(() => {
    let live = true;
    Promise.all([client.path.weeks(), client.path.plan()])
      .then(([{ weeks }, { plan }]) => {
        if (!live) return;
        setLoad({ state: 'ready', weeks, anchor: plan && weeks ? anchorOf(plan.weeks, weeks.options.today) : null });
        if (!weeks) return;
        setFirst((f) => (f === undefined ? weeks.settings.first : f));
        // A day row's Change starts on its minutes, unless the row is cut: what is set cannot be picked now (D-67 rule 7).
        if (start.kind === 'row') {
          const row = weeks.yourWeeks?.rows.find((r) => r.from === start.from && r.to === start.to);
          if (row && !row.cut) setMinutes((m) => m ?? row.minutes);
        }
      })
      .catch((e: unknown) => live && setLoad({ state: 'failed', message: onboardingError(e) }));
    return () => {
      live = false;
    };
    // The start is fixed for the life of the screen, so only the client and a retry read again.
  }, [client, attempt]);

  const weeks = load.state === 'ready' ? load.weeks : null;
  const base = weeks?.settings ?? null;
  const entries = useMemo(() => asEntries(days), [days]);
  // The settings with the days' minutes chosen (or as they stand, when no day is being changed).
  const settled = chosen ?? base;
  const firstNow = first === undefined ? (base?.first ?? null) : first;

  const body: PreviewWeeksBody | null = useMemo(() => {
    if (!base || !settled || step === 'say') return null;
    const said = occasion ? { occasion } : {};
    if (step === 'days') return entries.length ? { settings: withFirst(base, base.first), step: 'days', days: entries, ...said } : null;
    if (step === 'minutes') return entries.length ? { settings: withFirst(base, base.first), step: 'minutes', days: entries, ...said } : null;
    return { settings: withFirst(settled, firstNow), step, ...said };
  }, [base, settled, step, entries, firstNow, occasion]);
  const preview = usePreview(body, previewAttempt);

  const toggleDay = useCallback((date: string) => setDays((d) => (d.includes(date) ? d.filter((x) => x !== date) : [...d, date])), []);
  const retry = useCallback(() => {
    setLoad({ state: 'loading' });
    setAttempt((n) => n + 1);
  }, []);
  return {
    load,
    weeks,
    step,
    setStep,
    days,
    toggleDay,
    setDays,
    occasion,
    setOccasion,
    minutes,
    setMinutes,
    chosen,
    setChosen,
    first: firstNow,
    setFirst,
    preview,
    previewAgain: useCallback(() => setPreviewAttempt((n) => n + 1), []),
    /**
     * The settings moved under her (another device): read them again and build the change afresh over them, so Apply
     * never writes back what the other device changed (review H2). The days and minutes she picked stay; question 2
     * asks again for its choices over the new settings, and she goes on from there.
     */
    startOver: useCallback(() => {
      setChosen(null);
      setStep((s) => (days.length ? 'minutes' : s === 'final' ? 'first' : s));
      setAttempt((n) => n + 1);
    }, [days.length]),
    /** Read the settings and options again (after a subscription): the same answers, asked again. */
    readAgain: useCallback(() => {
      setAttempt((n) => n + 1);
      setPreviewAttempt((n) => n + 1);
    }, []),
    retry,
  };
}
