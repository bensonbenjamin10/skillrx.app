import { color, font, space, type } from '@skillrx/tokens';
import { Screen, Toast } from '@skillrx/ui';
import { type Href, router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSubscribe } from '../../checkout/useSubscribe';
import { PlansSheet } from '../../meter/PlansSheet';
import { usePageTitle } from '../../nav/usePageTitle';
import { FrameTop } from '../../onboarding/FrameTop';
import { StateView } from '../../onboarding/StateView';
import { changeHref, clearedToast, withoutRow, type WeeksRow } from './edit';
import { APPLIED_TOAST, takeApplied, useWeeksWrite } from './useWeeksWrite';
import { useYourWeeks } from './useYourWeeks';
import { YourWeeksCard } from './YourWeeksCard';

const back = () => (router.canGoBack() ? router.back() : router.replace('/today'));

/** While setup is not finished, or the goal cannot be planned, there are no weeks to set. */
export const NO_WEEKS = 'Your weeks start once your goal is set. Rx plans them from your daily time.';

/**
 * Me → Your weeks (D-53, D-67): the card the boards draw in Me, on a page of its own until Me is a page. Each row's
 * Clear takes that row away with an Undo; "See plans ›" opens the plans over it and reads the weeks again after a
 * subscription. Change on a row opens Plan with Rx on that row's question (R1-143).
 */
export function YourWeeksScreen() {
  usePageTitle('Your weeks');
  const { load, retry, take } = useYourWeeks();
  const write = useWeeksWrite(take);
  // Back from Plan with Rx after Apply: the new rows at once, and "Your weeks are changed." with Undo.
  const offer = write.offer;
  // Back from anywhere else (Plan with Rx's panel beside the Path applies there, review M2): read the weeks again, quietly.
  const seen = useRef(false);
  useFocusEffect(
    useCallback(() => {
      const w = takeApplied();
      if (w) {
        take(w);
        offer(w, APPLIED_TOAST);
      } else if (seen.current) take(null);
      seen.current = true;
    }, [take, offer]),
  );
  const [plans, setPlans] = useState(false);
  const subscribe = useSubscribe(
    useCallback(() => {
      setPlans(false);
      take(null);
    }, [take]),
  );
  const undo = write.toast?.undo;
  const action = useMemo(() => (undo ? { label: 'Undo', onPress: undo } : undefined), [undo]);
  const overlay = <Toast text={write.toast?.text ?? null} action={action} onDone={write.dismiss} />;

  if (load.state !== 'ready')
    return (
      <Screen kind="form" card>
        <FrameTop onBack={back} />
        <StateView error={load.state === 'failed' ? load.message : null} onRetry={retry} />
      </Screen>
    );
  const weeks = load.weeks;
  const clear = (row: WeeksRow) => {
    if (weeks) void write.put(withoutRow(weeks.settings, row), weeks.version, clearedToast(row));
  };
  return (
    // The page's one card is Your weeks itself (as in Me on the boards), so the column is not put on a card of its own.
    <Screen kind="form" card={!weeks} overlay={overlay}>
      <FrameTop onBack={back} brand />
      <View style={styles.gap} />
      {weeks ? (
        <>
          <YourWeeksCard weeks={weeks.yourWeeks} busy={write.busy} onChange={(row) => router.push(changeHref(row) as Href)} onSet={() => router.push('/plan-with-rx')} onClear={clear} onPlans={() => setPlans(true)} />
          <PlansSheet open={plans} reason="browse" meter={null} onClose={() => setPlans(false)} subscribe={subscribe} />
        </>
      ) : (
        <>
          <Text accessibilityRole="header" aria-level={1} style={styles.h1}>Your weeks</Text>
          <Text style={styles.lede}>{NO_WEEKS}</Text>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { height: space.lg },
  h1: { marginBottom: space.lg, fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, letterSpacing: -0.3, color: color.ink },
  lede: { fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.textSecondary },
});
