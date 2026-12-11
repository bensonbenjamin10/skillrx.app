import { space } from '@skillrx/tokens';
import { BONES, Skeleton, StatePanel } from '@skillrx/ui';
import { StyleSheet, View } from 'react-native';
import { OFFLINE_COPY } from '../states/copy';
import { errorBody, readsOffline, type LoadFailure } from '../states/failure';
import { NOTHING_DUE, RECALL_ALREADY_DONE } from './copy';

/**
 * Recall before a card is on screen (board "States"): the shapes of the card and its buttons while the session loads,
 * never a spinner; nothing due today, with the way back to Today; offline (it loads again by itself when the network is
 * back) or an error, each with Try again.
 */
export function RecallStates({ failure, empty, ratedToday = 0, onRetry, onToday }: { failure: LoadFailure | null; empty: boolean; ratedToday?: number; onRetry: () => void; onToday: () => void }) {
  let state;
  if (empty) {
    const c = ratedToday > 0 ? RECALL_ALREADY_DONE(ratedToday) : NOTHING_DUE;
    state = <StatePanel announce="status" title={c.title} body={c.body} actions={[{ label: 'Back to Today', onPress: onToday }]} />;
  }
  else if (!failure) return <View style={styles.bones}><Skeleton bones={BONES.recall} label="Loading today's recall" /></View>;
  else if (readsOffline(failure))
    state = (
      <StatePanel
        announce="status"
        title={OFFLINE_COPY.title}
        body={OFFLINE_COPY.body}
        actions={[{ label: OFFLINE_COPY.action, onPress: onRetry }, { label: 'Back to Today', onPress: onToday, kind: 'quiet' }]}
      />
    );
  else
    state = (
      <StatePanel
        title="Couldn't load today's recall."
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
