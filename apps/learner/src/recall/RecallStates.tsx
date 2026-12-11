import { space } from '@skillrx/tokens';
import { BONES, Skeleton, StatePanel } from '@skillrx/ui';
import { StyleSheet, View } from 'react-native';
import { OFFLINE_TITLE } from '../states/copy';
import { errorBody, type LoadFailure } from '../states/failure';
import { NOTHING_DUE } from './copy';

/**
 * Recall before a card is on screen (board "States"): the shapes of the card and its buttons while the session loads,
 * never a spinner; nothing due today, with the way back to Today; offline (it loads again by itself when the network is
 * back) or an error, each with Try again.
 */
export function RecallStates({ failure, empty, onRetry, onToday }: { failure: LoadFailure | null; empty: boolean; onRetry: () => void; onToday: () => void }) {
  let state;
  if (empty)
    state = <StatePanel announce="status" title={NOTHING_DUE.title} body={NOTHING_DUE.body} actions={[{ label: 'Back to Today', onPress: onToday }]} />;
  else if (!failure) return <View style={styles.bones}><Skeleton bones={BONES.recall} label="Loading today's recall" /></View>;
  else if (failure.kind === 'offline')
    state = (
      <StatePanel
        announce="status"
        title={OFFLINE_TITLE}
        body="Recall loads as soon as you're back. Ratings you already gave are kept on this device."
        actions={[{ label: 'Try again', onPress: onRetry }, { label: 'Back to Today', onPress: onToday, kind: 'quiet' }]}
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
