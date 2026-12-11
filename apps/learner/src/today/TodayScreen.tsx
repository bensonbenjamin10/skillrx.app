import { space } from '@skillrx/tokens';
import { AppScreen, StatePanel, Toast, useAppLayout } from '@skillrx/ui';
import { Redirect, router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppNav } from './AppNav';
import { DayNote } from './DayNote';
import { SEGMENT_LABEL } from './labels';
import { MeMenu } from './MeMenu';
import { PathCard } from './PathCard';
import { SessionCard } from './SessionCard';
import { TodayHeader } from './TodayHeader';
import { TodayStates } from './TodayStates';
import { useToday } from './useToday';
import { todayView } from './view';
import { useOnline } from '../network/useOnline';
import { OFFLINE_TODAY } from '../states/copy';
import { TodayMeterLine } from '../meter/TodayMeterLine';
import { useTodayMeter } from '../meter/useTodayMeter';
import { headStartOffered } from '../meter/model';
import { SwitchSheet } from '../switch/SwitchSheet';
import { WeekCard } from './WeekCard';
import { useStartRecall } from '../recall/useStartRecall';
import { takeFlash } from '../states/flash';

const open = (slug: string) => router.push({ pathname: '/topic/[slug]', params: { slug } });

/**
 * Spine step 10, Today (boards "Today", "Today, tablet", "Today, web"): the countdown, one ordered session planned by
 * the server with Rx's reason and one Start (recall first while cards are due, R1-07), this week and the path (on every size). Phone stacks the cards over a tab bar; tablet
 * and web put the session beside the path when the window has room for two columns. The stage chip and Me → "Change
 * my goal" open the switch (spine step 14); a saved switch reloads Today. A finished doctor whose goal can no longer be
 * planned is sent to the switch, not back into onboarding.
 */
export function TodayScreen() {
  const { load, retry, refresh, refreshing } = useToday();
  const view = todayView(load, useOnline());
  const layout = useAppLayout();
  const [me, setMe] = useState(false);
  const [switching, setSwitching] = useState(false);
  const recall = useStartRecall();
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
  const overlay = <Toast text={flash} onDone={hideFlash} />;
  const name = load.state === 'ready' ? load.data.name : null;
  const nav = (kind: Parameters<typeof AppNav>[0]['kind']) => <AppNav kind={kind} onMe={() => setMe(true)} />;

  // A finished doctor with no Today has a goal that can no longer be planned: they fix it in the switch (one save, one
  // history row), never in onboarding's step-by-step saves.
  const needsGoal = view.kind === 'needsGoal';
  useEffect(() => {
    if (needsGoal) setSwitching(true);
  }, [needsGoal]);

  if (view.kind === 'onboarding') return <Redirect href="/onboarding/goal" />;
  if (view.kind !== 'ready' || load.state !== 'ready' || !load.data.today)
    return (
      <AppScreen nav={nav} overlay={overlay}>
        <TodayStates failure={load.state === 'failed' ? load.failure : null} onRetry={retry} onUpdateGoal={needsGoal ? () => setSwitching(true) : undefined} />
        <MeMenu open={me} name={name} onClose={() => setMe(false)} onChangeGoal={() => setSwitching(true)} />
        <SwitchSheet open={switching} onClose={() => setSwitching(false)} onSwitched={retry} />
      </AppScreen>
    );

  const { today, segment } = load.data;
  const lc = layout.layoutClass;
  const main = today.session ? (
    <SessionCard
      session={today.session}
      recall={today.recall}
      firstDay={today.firstDay}
      layoutClass={lc}
      onStart={() => open(today.session!.topic.slug)}
      onStartRecall={recall.start}
      startingRecall={recall.starting}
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
    />
  );
  const two = layout.columns === 2;
  return (
    <AppScreen nav={nav} refreshing={refreshing} onRefresh={refreshAll} overlay={overlay}>
      <View style={lc === 'phone' ? styles.stackPhone : styles.stack}>
        {view.offline ? <StatePanel announce="status" title={OFFLINE_TODAY.title} body={OFFLINE_TODAY.body} /> : null}
        <TodayHeader today={today} name={name} segment={segment ? (SEGMENT_LABEL[segment] ?? null) : null} layoutClass={lc} onSwitch={() => setSwitching(true)} />
        <View style={two ? styles.row : styles.stack}>
          <View style={two ? styles.main : undefined}>{main}</View>
          <View style={[two ? styles.side : undefined, lc === 'phone' ? styles.stackPhone : styles.stack]}>
            {lc === 'desktop' ? <PathCard today={today} web /> : <WeekCard today={today} layoutClass={lc} />}
            {lc !== 'desktop' ? <PathCard today={today} web={false} /> : null}
          </View>
        </View>
        {lc === 'desktop' ? <WeekCard today={today} layoutClass={lc} /> : null}
        <TodayMeterLine meter={meter.meter} reload={meter.reload} />
      </View>
      <MeMenu open={me} name={name} onClose={() => setMe(false)} onChangeGoal={() => setSwitching(true)} />
      <SwitchSheet open={switching} onClose={() => setSwitching(false)} onSwitched={refreshAll} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  stack: { gap: space.xxl },
  stackPhone: { gap: 14 },
  row: { flexDirection: 'row', gap: space.xxl, alignItems: 'flex-start' },
  main: { flex: 3 },
  side: { flex: 2 },
});
