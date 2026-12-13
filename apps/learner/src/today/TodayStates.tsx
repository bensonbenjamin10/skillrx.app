import { space } from '@skillrx/tokens';
import { BONES, Skeleton, StatePanel } from '@skillrx/ui';
import { StyleSheet, View } from 'react-native';
import { TAB_HEAD_HEIGHT } from '../nav/TabHead';
import { errorBody, noAnswerCopy } from '../states/failure';
import type { TodayFailure } from './useToday';

/**
 * Today before the plan is in (board "States"): the shapes of the header and the session card while loading, never a
 * spinner; offline or a failure with Try again (offline, it also loads again by itself when the network is back); and
 * a finished doctor whose goal can no longer be planned (a stage or exam the catalogue retired), who changes it
 * through the switch.
 */
export function TodayStates({ failure, onRetry, onUpdateGoal, wide }: { failure: TodayFailure | null; onRetry: () => void; onUpdateGoal?: () => void; wide?: boolean }) {
  let state;
  const none = failure ? noAnswerCopy(failure) : null;
  if (onUpdateGoal)
    state = (
      <StatePanel
        title="Your goal needs an update"
        body="Part of your goal is no longer offered. Choose again and Rx re-plans your path; your reading and cards stay."
        actions={[{ label: 'Update my goal', onPress: onUpdateGoal }]}
      />
    );
  else if (!failure) return <View style={wide ? styles.bonesWide : styles.bones}><Skeleton bones={BONES.today} label="Loading today’s plan" /></View>;
  else if (none) {
    state = <StatePanel announce="status" title={none.title} body={none.body} actions={[{ label: none.action, onPress: onRetry }]} />;
  }
  else
    state = (
      <StatePanel
        title="Couldn’t load today’s plan"
        body={errorBody(failure.kind === 'other' ? failure : { cause: 'server', ref: null })}
        actions={[{ label: 'Try again', onPress: onRetry }]}
      />
    );
  return <View style={styles.box}>{state}</View>;
}

const styles = StyleSheet.create({
  bones: { paddingTop: space.sm },
  // From tablet width the session's shape stands where its card will: under the tabs' head and the step below it.
  bonesWide: { paddingTop: TAB_HEAD_HEIGHT + space.xl - (BONES.today[0].h + BONES.today[1].h + 2 * space.md) },
  box: { marginTop: space.xxl },
});
