import { space } from '@skillrx/tokens';
import { type AppLayout, StatePanel } from '@skillrx/ui';
import { StyleSheet, View } from 'react-native';
import { errorBody, noAnswerCopy } from '../states/failure';
import { TodayLoading } from './TodayLoading';
import type { TodayFailure } from './useToday';

/**
 * Today before the plan is in (board "States"): while loading, the shapes of the whole page at its real heights (SH9),
 * never a spinner; offline or a failure with Try again (offline, it also loads again by itself when the network is back); and
 * a finished doctor whose goal can no longer be planned (a stage or exam the catalogue retired), who changes it
 * through the switch.
 */
export function TodayStates({ failure, onRetry, onUpdateGoal, layout, beside }: { failure: TodayFailure | null; onRetry: () => void; onUpdateGoal?: () => void; layout: AppLayout; beside?: boolean }) {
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
  else if (!failure) return <TodayLoading layout={layout} beside={beside} />;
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
  box: { marginTop: space.xxl },
});
