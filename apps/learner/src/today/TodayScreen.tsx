import { space } from '@skillrx/tokens';
import { AppScreen, StatusStrip, Toast, useAppLayout } from '@skillrx/ui';
import { Redirect, router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { DayNote } from './DayNote';
import { ListeningCard } from './ListeningCard';
import { foldedListening, listeningLine, putListeningAway } from './listening';
import { LISTEN_ON } from '../reader/listen/flag';
import { sessionKicker } from './dayOff';
import { SEGMENT_LABEL } from './labels';
import { PathCard } from './PathCard';
import { SessionCard } from './SessionCard';
import { TodayHeader } from './TodayHeader';
import { TodayStates } from './TodayStates';
import { useAppChrome } from './useAppChrome';
import { clearStartDraft, isSavingStart, useStartDraft } from '../start/draft';
import { WelcomeBack } from '../start/WelcomeBack';
import { useToday } from './useToday';
import { todayView } from './view';
import { usePageTitle } from '../nav/usePageTitle';
import { useOpenTab } from '../nav/useTabLink';
import { useOnline } from '../network/useOnline';
import { OFFLINE_TODAY } from '../states/copy';
import { TodayMeterLine } from '../meter/TodayMeterLine';
import { useTodayMeter } from '../meter/useTodayMeter';
import { headStartOffered, skipOffer } from '../meter/model';
import { WeekCard } from './WeekCard';
import { useStartRecall } from '../recall/useStartRecall';
import { takeFlash } from '../states/flash';

const open = (slug: string) => router.push({ pathname: '/topic/[slug]', params: { slug } });
// Today's "Resume listening" (R1-163): the note opens and Listen starts at her place, one tap.
const listenOn = (slug: string) => router.push({ pathname: '/topic/[slug]', params: { slug, listen: '1' } });
// "Read instead" under a folded "Resume listening": the same place, no voice.
const readAt = (slug: string) => router.push({ pathname: '/topic/[slug]', params: { slug, listen: 'read' } });

/**
 * Spine step 10, Today (boards "Today", "Today, tablet", "Today, web"): the countdown, one ordered session planned by
 * the server with Rx's reason and one Start (recall first while cards are due, R1-07, with a quiet link past it to the
 * note while free reading is left, D-52), this week and the path (on every size). Phone stacks the cards over a tab bar; tablet
 * and web put the session beside the path when the window has room for two columns. The stage chip and Me → "Change
 * my goal" open the switch (spine step 14); a saved switch reloads Today. A finished doctor whose goal can no longer be
 * planned is sent to the switch, not back into onboarding.
 */
export function TodayScreen() {
  const { load, retry, refresh, refreshing } = useToday();
  const view = todayView(load, useOnline());
  const layout = useAppLayout();
  const recall = useStartRecall();
  const openTab = useOpenTab();
  const meter = useTodayMeter();
  // Pull to refresh (and Check again, and a saved switch) reads the plan and the meter together.
  const reloadMeter = meter.reload;
  const refreshAll = useCallback(() => {
    refresh();
    reloadMeter();
  }, [refresh, reloadMeter]);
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
  const welcomeBack = !!draft.segment && !isSavingStart();
  const switched = useCallback(() => {
    clearStartDraft(); // a saved switch answers "Welcome back" too
    (ready ? refreshAll : retry)();
  }, [ready, refreshAll, retry]);
  const { nav, sheets, banner, openSwitch, openSwitchWith } = useAppChrome('today', name, switched, refreshAll);
  const overlay = (
    <>
      <Toast text={flash} onDone={hideFlash} />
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
  if (view.kind !== 'ready' || load.state !== 'ready' || !load.data.today)
    return (
      <AppScreen nav={nav} overlay={overlay}>
        <TodayStates failure={load.state === 'failed' ? load.failure : null} onRetry={retry} onUpdateGoal={needsGoal ? openSwitch : undefined} layout={layout} />
        {sheets}
      </AppScreen>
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
  const two = layout.columns === 2;
  return (
    <AppScreen nav={nav} refreshing={refreshing} onRefresh={refreshAll} overlay={overlay}>
      <View style={lc === 'phone' ? styles.stackPhone : styles.stack}>
        {/* From tablet width the head is the one every tab shares, a step above the first card and a step under the
            offline strip, as on Path and Library. */}
        <View style={lc === 'phone' ? styles.stackPhone : styles.head}>
          {view.offline ? <StatusStrip text={OFFLINE_TODAY.line} action={{ label: OFFLINE_TODAY.action, onPress: refreshAll }} /> : null}
          <TodayHeader today={today} name={name} segment={segment ? (SEGMENT_LABEL[segment] ?? null) : null} layoutClass={lc} onSwitch={openSwitch} />
        </View>
        {welcomeBack ? <WelcomeBack draft={draft} onUseNew={openSwitchWith} /> : null}
        {/* Today waits behind her choice, dimmed and out of reach until she makes it (board OP17). */}
        <View
          style={[two ? styles.row : styles.stack, welcomeBack && styles.waiting]}
          pointerEvents={welcomeBack ? 'none' : 'auto'}
          aria-hidden={welcomeBack || undefined}
        >
          {/* "Resume listening" stands under the day's session (board ListenStates2). */}
          <View style={[two ? styles.main : undefined, lc === 'phone' ? styles.stackPhone : styles.stack]}>
            {main}
            {resume}
          </View>
          {/* One grid at every width with two columns (round 2, A39): the week, then the path, beside the session. */}
          {/* Upright on a tablet the two short cards sit side by side, as tall as each other (ADR-0033, board SH5). */}
          <View style={[two ? styles.side : undefined, layout.todayPair ? styles.pair : lc === 'phone' ? styles.stackPhone : styles.stack]}>
            <View style={layout.todayPair ? styles.half : undefined}>
              <WeekCard today={today} layoutClass={lc} fill={layout.todayPair} />
            </View>
            {/* The same short card at every size (board TodayPhoneShortPath): the week's notes are on the Path. */}
            {today.progress.topicsTotal ? (
              <View style={layout.todayPair ? styles.half : undefined}>
                <PathCard today={today} onOpen={() => openTab('path', '/path')} fill={layout.todayPair} />
              </View>
            ) : null}
          </View>
        </View>
        <TodayMeterLine meter={meter.meter} reload={meter.reload} />
      </View>
      {sheets}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  stack: { gap: space.xxl },
  stackPhone: { gap: 14 },
  // The cards sit `xxl` apart; the first one sits `xl` under the head, where Path's and the Library's first card does.
  head: { gap: space.xl, marginBottom: space.xl - space.xxl },
  row: { flexDirection: 'row', gap: space.xxl, alignItems: 'flex-start' },
  main: { flex: 3 },
  side: { flex: 2 },
  pair: { flexDirection: 'row', gap: space.xxl, alignItems: 'stretch' },
  half: { flex: 1 },
  waiting: { opacity: 0.4 },
});
