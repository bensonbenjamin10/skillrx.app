import { space } from '@skillrx/tokens';
import { BONES, Skeleton, StatePanel } from '@skillrx/ui';
import { StyleSheet, View } from 'react-native';
import { OFFLINE_TITLE } from '../states/copy';
import { errorBody } from '../states/failure';
import type { TodayFailure } from './useToday';

/**
 * Today before the plan is in (board "States"): the shapes of the header and the session card while loading, never a
 * spinner; offline or a failure with Try again (offline, it also loads again by itself when the network is back); and
 * a finished doctor whose goal can no longer be planned (a stage or exam the catalogue retired), who changes it
 * through the switch.
 */
export function TodayStates({ failure, onRetry, onUpdateGoal }: { failure: TodayFailure | null; onRetry: () => void; onUpdateGoal?: () => void }) {
  let state;
  if (onUpdateGoal)
    state = (
      <StatePanel
        title="Your goal needs an update."
        body="Part of your goal is no longer offered. Choose again and Rx re-plans your path; your reading and cards stay."
        actions={[{ label: 'Update my goal', onPress: onUpdateGoal }]}
      />
    );
  else if (!failure) return <View style={styles.bones}><Skeleton bones={BONES.today} label="Loading today's plan" /></View>;
  else if (failure.kind === 'offline')
    state = (
      <StatePanel
        announce="status"
        title={OFFLINE_TITLE}
        body="Your place in every note and your answers are kept. Today loads as soon as you're back."
        actions={[{ label: 'Try again', onPress: onRetry }]}
      />
    );
  else
    state = (
      <StatePanel
        title="Couldn't load today's plan."
        body={errorBody(failure.kind === 'other' ? failure : { cause: 'server', ref: null })}
        actions={[{ label: 'Try again', onPress: onRetry }]}
      />
    );
  return <View style={styles.box}>{state}</View>;
}

const styles = StyleSheet.create({
  bones: { paddingTop: space.sm },
  box: { marginTop: space.xxl },
});
