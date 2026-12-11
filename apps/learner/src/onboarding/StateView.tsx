import { space } from '@skillrx/tokens';
import { BONES, Skeleton, StatePanel } from '@skillrx/ui';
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
          title={error === OFFLINE ? "You're offline." : "Couldn't load your setup."}
          body={error === OFFLINE ? "Nothing you've saved is lost. Check your connection and try again." : error}
          actions={onRetry ? [{ label: 'Try again', onPress: onRetry }] : []}
        />
      ) : (
        <Skeleton bones={BONES.form} label="Loading" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({ box: { marginTop: space.xxl } });
