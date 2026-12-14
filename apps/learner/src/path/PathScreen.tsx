import type { WeeksPreview, WeeksWritten } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { APP_PANEL_WIDTH, APP_UPRIGHT_WIDTH, AppScreen, Sheet, StatePanel, StatusStrip, Toast, useAppLayout, usePanelPlace } from '@skillrx/ui';
import { Redirect, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTabBack } from '../library/useTabBack';
import { TabHead } from '../nav/TabHead';
import { pathClearedToast } from '../me/weeks/edit';
import { APPLIED_TOAST, takeApplied, useWeeksWrite, writtenVersion } from '../me/weeks/useWeeksWrite';
import { useOpenTab } from '../nav/useTabLink';
import { usePageTitle } from '../nav/usePageTitle';
import { useSession } from '../session/context';
import { useOnline } from '../network/useOnline';
import { OFFLINE_TODAY, STALE_PATH } from '../states/copy';
import { SEGMENT_LABEL } from '../today/labels';
import { StageChip } from '../today/StageChip';
import { useAppChrome } from '../today/useAppChrome';
import { PartsCard } from './PartsCard';
import { PathRail } from './PathRail';
import { PathStates } from './PathStates';
import { PathSummary } from './PathSummary';
import { type PlanPanelHost, PlanWithRxScreen } from './plan/PlanWithRxScreen';
import { startKey, startOf, startParams, type StartQuery } from './plan/start';
import { usePath } from './usePath';
import { doneCopy, hasParts, headerLine, NO_TOPICS } from './view';

const open = (slug: string) => router.push({ pathname: '/topic/[slug]', params: { slug } });
/** Closing Plan with Rx's panel takes its words off the Path's address. */
const closePlan = () => router.setParams({ plan: undefined, from: undefined, to: undefined, first: undefined, back: undefined });

/**
 * The Path (boards Path*, R1-37): the doctor's whole plan as the server laid it. How far along they are and Rx's line
 * on the pace; then the weeks as a rail, with this week's notes to open; and, where the window has two columns, the
 * same path by the part of the book beside it. The stage chip opens the switch of stage or goal, as on Today. Nothing
 * here counts, schedules or decides: every number, date and line is the server's.
 */
export function PathScreen() {
  const { load, retry, refresh, refreshing, stale } = usePath();
  const online = useOnline();
  // Plan with Rx beside the rail where a panel fits (boards PlanTablet, PlanWeb): opened by `?plan=1` on the address.
  const q = useLocalSearchParams<StartQuery & { plan?: string; back?: string; goal?: string }>();
  // An upright tablet or a narrow browser: the same flow in a 640 sheet over the dimmed Path (board PlanPortrait, P6);
  // a phone, upright or on its side, opens it as its own screen.
  const place = usePanelPlace();
  const beside = place === 'panel';
  const over = place === 'sheet';
  const planOpen = beside && q.plan === '1';
  const sheetOpen = over && q.plan === '1';
  const start = startOf(q);
  // The sheet keeps the start it opened with while it fades out, so it does not start again on its way out (review L1).
  const sheetStart = useRef(start);
  if (sheetOpen) sheetStart.current = start;
  const layout = useAppLayout(planOpen ? APP_PANEL_WIDTH : 0);
  const { doctor } = useSession();
  const openTab = useOpenTab();
  // Every past week listed, once the doctor asks for them.
  const [all, setAll] = useState(false);
  const data = load.state === 'ready' ? load.data : null;
  // A saved switch lays a new plan: loaded again from its shapes.
  const { nav, sheets, banner, openSwitch } = useAppChrome('path', data?.name ?? null, retry);
  // Plan with Rx read that she wants her goal changed: Your goal opens here, once (`?goal=1`).
  const wantsGoal = q.goal === '1';
  useEffect(() => {
    if (!wantsGoal) return;
    router.setParams({ goal: undefined });
    openSwitch();
  }, [wantsGoal, openSwitch]);
  useTabBack();
  usePageTitle('Path');
  // Clear on the progress card: the plan is read again after it (and after its Undo), so the pace line follows.
  const weeks = useWeeksWrite(refresh);
  // Back from Plan with Rx after Apply: "Your weeks are changed." with Undo (board PlanAppliedPhone).
  const offer = weeks.offer;
  useFocusEffect(
    useCallback(() => {
      const w = takeApplied();
      if (w) offer(w, APPLIED_TOAST);
    }, [offer]),
  );
  // The preview on screen in the panel: the rail marks the weeks it would change.
  const [railPreview, setRailPreview] = useState<WeeksPreview | null>(null);
  const host = useMemo<PlanPanelHost>(
    () => ({
      place: beside ? 'panel' : 'sheet',
      // Opened from elsewhere (a Your weeks row): closed with nothing changed, she goes back where she started (design).
      onClose: q.back === '1' && router.canGoBack() ? () => router.back() : closePlan,
      onApplied: (w: WeeksWritten) => {
        closePlan();
        offer(w, APPLIED_TOAST);
        refresh();
      },
      onPreview: setRailPreview,
    }),
    [offer, refresh, q.back, beside],
  );
  const undo = weeks.toast?.undo;
  const undoAction = useMemo(() => (undo ? { label: 'Undo', onPress: undo } : undefined), [undo]);

  // The window narrowed to a phone's with the flow open: it goes on as a screen of its own (review M1).
  const away = q.plan === '1' && !beside && !over;
  useEffect(() => {
    if (!away) return;
    const { plan: _plan, ...rest } = startParams(startOf(q));
    closePlan();
    router.push({ pathname: '/plan-with-rx', params: rest });
  }, [away]);

  // Onboarding is not finished: Today decides where the doctor goes.
  if (data && !data.plan && !data.finished) return <Redirect href="/today" />;

  const plan = data?.plan ?? null;
  const phone = layout.layoutClass === 'phone';
  const two = layout.columns === 2;
  const loading = load.state === 'loading';
  const segment = data?.segment ? (SEGMENT_LABEL[data.segment] ?? null) : null;
  const laid = plan && plan.status !== 'noTopics' ? plan : null;
  // While loading, the shapes stand where the cards will: the progress card in the head, the parts beside the rail.
  const aside = laid && hasParts(laid) ? <PartsCard plan={laid} /> : loading && two ? <View style={[styles.bone, styles.partsBone]} /> : undefined;
  // With no parts card on a wide window, the progress card and the weeks keep to one upright column at the page's
  // left edge, so their right edges agree (board PathNoPartsTablet). The title's row stays the page's width.
  // Beside an open panel the header and the cards share one column already (board PlanWebIsland).
  const narrow = two && !!laid && !aside && !planOpen;
  const strip = !plan ? null : !online ? OFFLINE_TODAY : stale ? STALE_PATH : null;
  const title = <Text accessibilityRole="header" aria-level={1} style={[styles.title, styles.fill]}>Your path</Text>;
  const chip = segment ? <StageChip segment={segment} onPress={openSwitch} /> : null;
  // The exam's line; as a shape while loading, and its room in every other state (no path yet, a failure), so the first card never moves.
  const line = plan ? <Text style={styles.sub}>{headerLine(plan)}</Text> : <View style={loading ? styles.subBone : styles.subRoom} />;
  const header = (
    <View style={phone ? styles.header : styles.headerWide}>
      {strip ? <StatusStrip text={strip.line} action={{ label: strip.action, onPress: refresh }} /> : null}
      {phone ? (
        <View style={styles.head}>
          <View style={styles.headRow}>
            {title}
            {chip}
          </View>
          {/* Under the title's row, so a long exam name has the page's whole width before it wraps. */}
          {line}
        </View>
      ) : (
        // Wider, the chip sits beside the title and its line together, in the head every tab shares.
        <TabHead end={chip}>
          <View style={styles.head}>
            {title}
            {line}
          </View>
        </TabHead>
      )}
      {laid ? (
        <View style={narrow ? styles.narrow : null}>
          <PathSummary
            plan={laid}
            phone={phone}
            // Held while a write is out, and while the plan on screen was read before the last write (review M1).
            onChange={laid.status === 'pathDone' ? undefined : beside || over ? () => router.setParams({ plan: '1', from: undefined, to: undefined, first: undefined }) : () => router.push('/plan-with-rx')}
            clearing={weeks.busy || refreshing || (laid.yourWeeks?.version ?? 0) < writtenVersion(doctor?.id)}
            onClearWeeks={laid.yourWeeks ? () => void weeks.clear(laid.yourWeeks!.version, (changed) => pathClearedToast(laid.dailyMinutes, changed)) : undefined}
          />
        </View>
      ) : null}
      {loading ? <View style={[styles.bone, phone ? styles.summaryBonePhone : styles.summaryBone]} /> : null}
    </View>
  );
  const toLibrary = () => openTab('library', '/library');
  // Always a panel slot on the Path (null when closed), so opening it never mounts the page again (review M3).
  const panel = planOpen ? <PlanWithRxScreen key={startKey(start)} start={start} panel={host} /> : null;
  const done = laid?.status === 'pathDone' ? doneCopy(laid) : null;
  // The sheets sit outside the frame: the frame's panes change with the window, and an open sheet must not start again.
  return (
    <>
      <AppScreen
        nav={nav}
        header={header}
        aside={aside}
        refreshing={plan ? refreshing : undefined}
        onRefresh={plan ? refresh : undefined}
        overlay={
          <>
            <Toast text={weeks.toast?.text ?? null} action={undoAction} onDone={weeks.dismiss} />
            {banner}
          </>
        }
        panel={panel}
      >
        {/* With nothing beside it on a wide window, the rail keeps to the upright column: its short lines are not stretched. */}
        <View style={[styles.stack, narrow ? styles.narrow : null, phone && !laid && !loading ? styles.lift : null]}>
          {laid ? (
            <>
              {done ? <StatePanel level={2} announce="status" title={done.title} body={done.body} actions={[{ label: done.action, onPress: toLibrary, kind: 'secondary' }]} fill /> : null}
              <PathRail plan={laid} all={all} onToggleAll={() => setAll((x) => !x)} onNote={open} preview={planOpen ? railPreview : null} changed={weeks.toast?.text === APPLIED_TOAST} />
            </>
          ) : plan ? (
            <StatePanel level={2} announce="status" title={NO_TOPICS.title} body={NO_TOPICS.body} actions={[{ label: NO_TOPICS.action, onPress: toLibrary, kind: 'secondary' }]} />
          ) : (
            <PathStates failure={load.state === 'failed' ? load.failure : null} onRetry={retry} onSetGoal={data ? openSwitch : undefined} />
          )}
        </View>
      </AppScreen>
      <Sheet open={sheetOpen} onClose={host.onClose} closeLabel="Close Plan with Rx" accessibilityLabel="Plan with Rx" ownClose steps>
        {/* The modal mounts it only while shown, and keeps it through the fade on close (P6 review L1). */}
        <PlanWithRxScreen key={startKey(sheetStart.current)} start={sheetStart.current} panel={host} />
      </Sheet>
      {sheets}
    </>
  );
}

const styles = StyleSheet.create({
  header: { gap: space.lg },
  // From tablet width the progress card starts where Today's and the Library's first card does, a step under the head.
  headerWide: { gap: space.xl },
  narrow: { width: '100%', maxWidth: APP_UPRIGHT_WIDTH },
  bone: { borderRadius: radius.xxl, backgroundColor: color.skeleton },
  // The progress card's heights: the count's row and Rx's line; on a phone the pace sits on a row of its own and the line takes two.
  summaryBone: { height: 98 },
  summaryBonePhone: { height: 153 },
  partsBone: { height: 250 },
  head: { gap: space.xs },
  // As tall as the stage chip with or without it, so the line below never moves when the chip arrives.
  headRow: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: space.md },
  fill: { flex: 1 },
  title: { fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, color: color.ink },
  sub: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.muted },
  subBone: { height: 14, width: '60%', marginVertical: (type.label.line - 14) / 2, borderRadius: radius.xs, backgroundColor: color.skeleton },
  subRoom: { height: type.label.line },
  // On a phone a state's card is the page's body, a wider gap under the head than the progress card's (which is in
  // the head): lifted by that difference, so it starts exactly where the progress card does.
  lift: { marginTop: space.lg - space.xl },
  stack: { gap: space.lg },
});
