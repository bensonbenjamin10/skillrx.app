import { space } from '@skillrx/tokens';
import { BONES, Skeleton, StatePanel } from '@skillrx/ui';
import { StyleSheet, View } from 'react-native';
import { OFFLINE_COPY, UNREACHABLE_COPY } from '../states/copy';
import { OFFLINE, UNREACHABLE } from './errors';

/**
 * Loading and error-with-retry for the form screens (onboarding, the first win, the reminder, the switch; board
 * "States"): shapes of the real content while loading, no spinner; a plain message and "Try again" when it fails.
 * Offline reads as offline (only where the device reports it); SkillRx not answering reads "Can't reach SkillRx".
 */
export function StateView({ error, onRetry }: { error?: string | null; onRetry?: () => void }) {
  const none = error === OFFLINE ? OFFLINE_COPY : error === UNREACHABLE ? UNREACHABLE_COPY : null;
  return (
    <View style={styles.box}>
      {error ? (
        <StatePanel
          announce={none ? 'status' : undefined}
          title={none ? none.title : "Couldn't load this."}
          body={none ? none.body : error}
          actions={onRetry ? [{ label: 'Try again', onPress: onRetry }] : []}
        />
      ) : (
        <Skeleton bones={BONES.form} label="Loading" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({ box: { marginTop: space.xxl } });
