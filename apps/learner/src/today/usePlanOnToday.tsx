import type { ThisWeek, WeeksWritten } from '@skillrx/contracts';
import { Sheet, usePanelPlace } from '@skillrx/ui';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { pathClearedToast } from '../me/weeks/edit';
import { APPLIED_TOAST, takeApplied, useWeeksWrite, writtenVersion } from '../me/weeks/useWeeksWrite';
import { type PlanPanelHost, PlanWithRxScreen } from '../path/plan/PlanWithRxScreen';
import { startKey, startOf, startParams, type StartQuery } from '../path/plan/start';
import { useSession } from '../session/context';
import type { WeekActions } from './WeekFoot';

/** Closing Plan with Rx takes its words off Today's address. */
const closePlan = () => router.setParams({ plan: undefined, from: undefined, to: undefined, first: undefined, back: undefined });

/**
 * Plan with Rx on Today (ADR-0036; boards PlanTablet, PlanWeb, PlanPortrait): beside the page where a panel fits, in a
 * 640 sheet over it on an upright tablet or a narrow browser, and on a phone a screen of its own. Opened by `?plan=1`
 * on Today's address; `?goal=1` opens Your goal once. After Apply, and after a Clear, the plan is read again and a toast
 * offers Undo.
 */
export function usePlanOnToday({ week, dailyMinutes, refresh, refreshing, openSwitch }: { week: ThisWeek | null; dailyMinutes: number; refresh: () => void; refreshing: boolean; openSwitch: () => void }): {
  /** The panel beside the page: null while closed, so opening it never mounts the page again. */
  panel: ReactNode;
  /** The sheet over the page; kept outside the page's frame. */
  sheet: ReactNode;
  toast: { text: string | null; action?: { label: string; onPress: () => void }; onDone: () => void };
  actions: WeekActions;
} {
  const q = useLocalSearchParams<StartQuery & { plan?: string; back?: string; goal?: string }>();
  const place = usePanelPlace();
  const beside = place === 'panel';
  const over = place === 'sheet';
  const sheetOpen = over && q.plan === '1';
  const start = startOf(q);
  // The sheet keeps the start it opened with while it fades out, so it does not start again on its way out (review L1).
  const sheetStart = useRef(start);
  if (sheetOpen) sheetStart.current = start;
  const { doctor } = useSession();

  // Plan with Rx read that she wants her goal changed: Your goal opens here, once.
  const wantsGoal = q.goal === '1';
  useEffect(() => {
    if (!wantsGoal) return;
    router.setParams({ goal: undefined });
    openSwitch();
  }, [wantsGoal, openSwitch]);

  const weeks = useWeeksWrite(refresh);
  const { offer, clear } = weeks;
  // Back from Plan with Rx on a phone, after Apply (board PlanAppliedPhone).
  useFocusEffect(
    useCallback(() => {
      const w = takeApplied();
      if (w) offer(w, APPLIED_TOAST);
    }, [offer]),
  );
  const back = q.back === '1';
  const host = useMemo<PlanPanelHost>(
    () => ({
      place: beside ? 'panel' : 'sheet',
      // Opened from elsewhere (a Your weeks row): closed with nothing changed, she goes back where she started (design).
      onClose: () => (back && router.canGoBack() ? router.back() : closePlan()),
      onApplied: (w: WeeksWritten) => {
        closePlan();
        offer(w, APPLIED_TOAST);
        refresh();
      },
    }),
    [offer, refresh, back, beside],
  );
  const undo = weeks.toast?.undo;
  const action = useMemo(() => (undo ? { label: 'Undo', onPress: undo } : undefined), [undo]);

  // The window narrowed to a phone's with the flow open: it goes on as a screen of its own (review M1).
  const away = q.plan === '1' && place === 'screen';
  useEffect(() => {
    if (!away) return;
    const { plan: _plan, ...rest } = startParams(startOf(q));
    closePlan();
    router.push({ pathname: '/plan-with-rx', params: rest });
  }, [away]);

  const version = week?.weeksVersion ?? 0;
  return {
    panel: beside && q.plan === '1' ? <PlanWithRxScreen key={startKey(start)} start={start} panel={host} /> : null,
    sheet: (
      <Sheet open={sheetOpen} onClose={host.onClose} closeLabel="Close Plan with Rx" accessibilityLabel="Plan with Rx" ownClose steps>
        {/* The modal mounts it only while shown, and keeps it through the fade on close (P6 review L1). */}
        <PlanWithRxScreen key={startKey(sheetStart.current)} start={sheetStart.current} panel={host} />
      </Sheet>
    ),
    toast: { text: weeks.toast?.text ?? null, action, onDone: weeks.dismiss },
    actions: {
      onChange: () => (place === 'screen' ? router.push('/plan-with-rx') : router.setParams({ plan: '1', from: undefined, to: undefined, first: undefined })),
      onClear: () => void clear(version, (changed) => pathClearedToast(dailyMinutes, changed)),
      held: weeks.busy || refreshing || version < writtenVersion(doctor?.id),
    },
  };
}
