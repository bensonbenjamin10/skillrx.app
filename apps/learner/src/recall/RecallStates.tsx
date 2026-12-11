import { space } from '@skillrx/tokens';
import { BONES, Skeleton, StatePanel } from '@skillrx/ui';
import { StyleSheet, View } from 'react-native';
import { errorBody, noAnswerCopy, type LoadFailure } from '../states/failure';

/**
 * Recall before a card is on screen (board "States"): the shapes of the card and its buttons while the session loads,
 * never a spinner; offline (it loads again by itself when the network is
 * back) or an error, each with Try again.
 */
export function RecallStates({ failure, onRetry, onToday }: { failure: LoadFailure | null; onRetry: () => void; onToday: () => void }) {
  let state;
  const none = failure ? noAnswerCopy(failure) : null;
  if (!failure) return <View style={styles.bones}><Skeleton bones={BONES.recall} label="Loading today’s recall" /></View>;
  else if (none) {
    state = (
      <StatePanel
        announce="status"
        title={none.title}
        body={none.body}
        actions={[{ label: none.action, onPress: onRetry }, { label: 'Back to Today', onPress: onToday, kind: 'quiet' }]}
      />
    );
  }
  else
    state = (
      <StatePanel
        title="Couldn’t load today’s recall"
        body={errorBody(failure.kind === 'other' ? failure : { cause: 'server', ref: null })}
        actions={[{ label: 'Try again', onPress: onRetry }, { label: 'Back to Today', onPress: onToday, kind: 'quiet' }]}
      />
    );
  return <View style={styles.box}>{state}</View>;
}

const styles = StyleSheet.create({
  bones: { paddingTop: 22 },
  box: { paddingTop: space.xxl },
});
