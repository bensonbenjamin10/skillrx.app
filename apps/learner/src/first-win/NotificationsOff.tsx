import { space } from '@skillrx/tokens';
import { StatePanel } from '@skillrx/ui';
import { StyleSheet, View } from 'react-native';
import { notificationsOffCopy } from './reminder';

/**
 * Notifications were declined (board "States", "Reminders · notifications off"): say what that means, offer the
 * system settings where there are any, and carry on to Today either way.
 */
export function NotificationsOff({ onSettings, onContinue }: { onSettings: (() => void) | null; onContinue: () => void }) {
  const c = notificationsOffCopy(onSettings !== null);
  return (
    <View style={styles.box}>
      <StatePanel
        announce="status"
        title={c.title}
        body={c.body}
        actions={[...(onSettings ? [{ label: 'Open Settings', onPress: onSettings }] : []), { label: 'Continue to my path', onPress: onContinue, kind: onSettings ? 'quiet' : 'primary' } as const]}
      />
    </View>
  );
}

const styles = StyleSheet.create({ box: { marginTop: space.lg } });
