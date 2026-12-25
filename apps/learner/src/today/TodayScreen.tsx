import { space } from '@skillrx/tokens';
import { APP_PANEL_WIDTH, AppScreen, StatusStrip, Toast, useAppLayout } from '@skillrx/ui';
import { Redirect, router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { DayNote } from './DayNote';
import { ListeningCard } from './ListeningCard';
import { foldedListening, listeningLine, putListeningAway } from './listening';
import { LISTEN_ON } from '../reader/listen/flag';
import { sessionKicker } from './dayOff';
import { SEGMENT_LABEL } from './labels';
import { SessionCard } from './SessionCard';
import { TodayHeader } from './TodayHeader';
import { TodayStates } from './TodayStates';
import { useAppChrome } from './useAppChrome';
import { useStartDraft } from '../start/draft';
import { Waiting } from '../start/Waiting';
import { WelcomeBack } from '../start/WelcomeBack';
import { usePlanOnToday } from './usePlanOnToday';
import { useToday } from './useToday';
import { todayView } from './view';
import { usePageTitle } from '../nav/usePageTitle';
import { useOpenTab } from '../nav/useTabLink';
import { useOnline } from '../network/useOnline';
import { OFFLINE_TODAY, STALE_PLAN } from '../states/copy';
import { TodayMeterLine } from '../meter/TodayMeterLine';
import { useTodayMeter } from '../meter/useTodayMeter';
import { headStartOffered, skipOffer } from '../meter/model';
import { WeekCard } from './WeekCard';
import { useStartRecall } from '../recall/useStartRecall';
import { takeFlash } from '../states/flash';
import { UpdatesRow } from '../updates/feed/UpdatesRow';
import { useRowOnToday } from '../updates/useRowOnToday';

const open = (slug: string) => router.push({ pathname: '/topic/[slug]', params: { slug } });
// Today's "Resume listening" (R1-163): the note opens and Listen starts at her place, one tap.
const listenOn = (slug: string) => router.push({ pathname: '/topic/[slug]', params: { slug, listen: '1' } });
// "Read instead" under a folded "Resume listening": the same place, no voice.
const readAt = (slug: string) => router.push({ pathname: '/topic/[slug]', params: { slug, listen: 'read' } });

/**
 * Spine step 10, Today (boards "Today", "Today, tablet", "Today, web"): the countdown, one ordered session planned by
 * the server with Rx's reason and one Start (recall first while cards are due, R1-07, with a quiet link past it to the
 * note while free reading is left, D-52), and this week with the plan's one line (ADR-0036). Phone and upright tablet stack
 * the cards; a tablet on its side and the web put the session beside the week. Plan with Rx opens over it. The stage chip and Me → "Change
 * my goal" open the switch (spine step 14); a saved switch reloads Today. A finished doctor whose goal can no longer be
 * planned is sent to the switch, not back into onboarding.
 */
export function TodayScreen() {
  const { load, retry, refresh, refreshing, stale } = useToday();
  const view = todayView(load, useOnline());
  const recall = useStartRecall();
  const openTab = useOpenTab();
  const meter = useTodayMeter();
  // Pull to refresh (and Check again, and a saved switch) reads the plan and the meter together.
  const reloadMeter = meter.reload;
  // "New in Medicine" (ADR-0038): Today waits for it a moment, so it never comes in under the doctor's finger.
  const updates = useRowOnToday(load.state === 'ready');
  const reloadUpdates = updates.reload;
  const refreshAll = useCallback(() => {
    refresh();
    reloadMeter();
    reloadUpdates();
  }, [refresh, reloadMeter, reloadUpdates]);
  // A line left by the screen the doctor just closed ("3 rated. The rest wait on Today." from recall): taken once.
  const [flash, setFlash] = useState<string | null>(null);
  useFocusEffect(
    useCallback(() => {
      const t = takeFlash();
      if (t) setFlash(t);
    }, []),
  );
  const hideFlash = useCallback(() => setFlash(null), []);
  const [, putAway] = useState(0);
  const name = load.state === 'ready' ? load.data.name : null;
  const ready = view.kind === 'ready' && load.state === 'ready' && !!load.data.today;
  // A saved switch reloads the plan: from its loading shapes when there was none, quietly (with the meter) over one.
  usePageTitle('Today');
  // A plan bought or restored from Me's plans: the Subscribed banner, and the meter read again (the meter line goes).
  // A number that already had a plan, met at "Save my plan" (OP17): her new answers wait for her choice.
  const draft = useStartDraft();
  const welcomeBack = draft.awaitingChoice && !!draft.segment;
  const { nav, sheets, banner, openSwitch, openSwitchWith } = useAppChrome('today', name, ready ? refreshAll : retry, refreshAll);
  const loaded = ready && load.state === 'ready' ? load.data.today : null;
  const plan = usePlanOnToday({ week: loaded?.thisWeek ?? null, dailyMinutes: loaded?.dailyMinutes ?? 0, refresh: refreshAll, refreshing, openSwitch });
  const layout = useAppLayout(plan.panel ? APP_PANEL_WIDTH : 0);
  const overlay = (
    <>
      <Toast text={flash} onDone={hideFlash} />
      <Toast text={plan.toast.text} action={plan.toast.action} onDone={plan.toast.onDone} />
      {banner}
    </>
  );

  // A finished doctor with no Today has a goal that can no longer be planned: they fix it in the switch (one save, one
  // history row), never in onboarding's step-by-step saves.
  const needsGoal = view.kind === 'needsGoal';
  useEffect(() => {
    if (needsGoal) openSwitch();
  }, [needsGoal, openSwitch]);

  if (view.kind === 'onboarding') return <Redirect href="/start" />;
  if (view.kind !== 'ready' || load.state !== 'ready' || !load.data.today || updates.waiting)
    return (
      <>
        <AppScreen nav={nav} overlay={overlay} panel={plan.panel}>
          <TodayStates failure={load.state === 'failed' ? load.failure : null} onRetry={retry} onUpdateGoal={needsGoal ? openSwitch : undefined} layout={layout} beside={!!plan.panel} />
        </AppScreen>
        {plan.sheet}
        {sheets}
      </>
    );

  const { today, segment } = load.data;
  const lc = layout.layoutClass;
  const listening = listeningLine(today.listening, LISTEN_ON);
  // One note, one door (design ruling 15 Dec): the listening note is the session's, so Start resumes it.
  const folded = foldedListening(listening, today.session);
  const main = today.session ? (
    <SessionCard
      session={today.session}
      kicker={sessionKicker(today)}
      recall={today.recall}
      firstDay={today.firstDay}
      layoutClass={lc}
      onStart={() => open(today.session!.topic.slug)}
      onStartRecall={recall.start}
      startingRecall={recall.starting}
      skip={skipOffer(meter.settled, meter.meter, today.session.topic.taster)}
      listening={folded ? { line: folded, onListen: () => listenOn(folded.slug), onRead: () => readAt(folded.slug) } : null}
    />
  ) : (
    <DayNote
      today={today}
      layoutClass={lc}
      headStart={headStartOffered(meter.meter)}
      onOpen={open}
      onRefresh={refreshAll}
      onStartRecall={recall.start}
      startingRecall={recall.starting}
      onYourWeeks={() => router.push('/your-weeks')}
    />
  );
  const resume = listening && !folded ? <ListeningCard line={listening} onResume={() => listenOn(listening.slug)} onDismiss={() => (putListeningAway(listening.key), putAway((n) => n + 1))} /> : null;
  // Beside Plan with Rx the page is one column (board PlanSide).
  const two = layout.columns === 2 && !plan.panel;
  const strip = view.offline ? OFFLINE_TODAY : stale ? STALE_PLAN : null;
  const meterLine = <TodayMeterLine meter={meter.meter} reload={meter.reload} />;
  return (
    <>
    <AppScreen nav={nav} refreshing={refreshing} onRefresh={refreshAll} overlay={overlay} panel={plan.panel}>
      <View style={lc === 'phone' ? styles.stackPhone : styles.stack}>
        {/* From tablet width the head is the one every tab shares, a step above the first card and a step under the
            offline strip, as on the Library. */}
        <View style={lc === 'phone' ? styles.stackPhone : styles.head}>
          {strip ? <StatusStrip text={strip.line} action={{ label: strip.action, onPress: refreshAll }} /> : null}
          <TodayHeader today={today} name={name} segment={segment ? (SEGMENT_LABEL[segment] ?? null) : null} layoutClass={lc} onSwitch={openSwitch} />
        </View>
        {welcomeBack ? <WelcomeBack draft={draft} onUseNew={openSwitchWith} /> : null}
        {/* Today waits behind her choice, dimmed and out of reach until she makes it (board OP17). */}
        <Waiting on={welcomeBack} style={two ? styles.row : styles.stack}>
          {/* "Resume listening" stands under the day's session (board ListenStates2). */}
          <View style={[two ? styles.main : undefined, lc === 'phone' ? styles.stackPhone : styles.stack]}>
            {main}
            {resume}
            {/* What is new in her subject stands under the day's reading, never before it (board Main, 25 Dec). */}
            {updates.feed ? <UpdatesRow feed={updates.feed} layoutClass={lc} bleed={lc === 'phone' ? layout.gutter : 0} /> : null}
            {/* Beside a tall week the free reading line stands under the session, never far below both (board TodaySide). */}
            {two ? meterLine : null}
          </View>
          <View style={two ? styles.side : undefined}>
            <WeekCard today={today} layoutClass={lc} onOpen={open} onLibrary={() => openTab('library', '/library')} actions={plan.actions} />
          </View>
        </Waiting>
        {two ? null : meterLine}
      </View>
    </AppScreen>
    {plan.sheet}
    {sheets}
    </>
  );
}

const styles = StyleSheet.create({
  stack: { gap: space.xxl },
  stackPhone: { gap: 14 },
  // The cards sit `xxl` apart; the first one sits `xl` under the head, where the Library's first card does.
  head: { gap: space.xl, marginBottom: space.xl - space.xxl },
  row: { flexDirection: 'row', gap: space.xxl, alignItems: 'flex-start' },
  main: { flex: 58, minWidth: 0 },
  side: { flex: 42, minWidth: 0 },
});
