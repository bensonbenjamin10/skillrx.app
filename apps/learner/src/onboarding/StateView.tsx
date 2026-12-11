import { space } from '@skillrx/tokens';
import { BONES, Skeleton, StatePanel } from '@skillrx/ui';
import { OFFLINE_COPY } from '../states/copy';
import { StyleSheet, View } from 'react-native';
import { OFFLINE } from './errors';

/**
 * Loading and error-with-retry for the form screens (onboarding, the first win, the reminder, the switch; board
 * "States"): shapes of the real content while loading, no spinner; a plain message and "Try again" when it fails.
 * Offline reads as offline, and says nothing is lost.
 */
export function StateView({ error, onRetry }: { error?: string | null; onRetry?: () => void }) {
  return (
    <View style={styles.box}>
      {error ? (
        <StatePanel
          title={error === OFFLINE ? OFFLINE_COPY.title : "Couldn't load this."}
          body={error === OFFLINE ? OFFLINE_COPY.body : error}
          actions={onRetry ? [{ label: OFFLINE_COPY.action, onPress: onRetry }] : []}
        />
      ) : (
        <Skeleton bones={BONES.form} label="Loading" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({ box: { marginTop: space.xxl } });
