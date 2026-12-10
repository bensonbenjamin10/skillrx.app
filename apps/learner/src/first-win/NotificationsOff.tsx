import { color, font, radius, space } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';

/**
 * Notifications were declined (board "States", "Reminders · notifications off"): say what that means, offer the
 * system settings where there are any, and carry on to Today either way.
 */
export function NotificationsOff({ onSettings, onContinue }: { onSettings: (() => void) | null; onContinue: () => void }) {
  return (
    <View style={styles.box} accessibilityRole="alert">
      <Text style={styles.title}>Notifications are off, so reminders can't reach you.</Text>
      <Text style={styles.body}>
        {onSettings ? 'Turn them on in Settings, or get your daily recall on WhatsApp instead.' : 'Allow them for this site in your browser settings, or get your daily recall on WhatsApp instead.'}
      </Text>
      {onSettings ? <Button label="Open Settings" onPress={onSettings} /> : null}
      <Button label="Continue to my path" variant={onSettings ? 'link' : 'primary'} onPress={onContinue} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 10, marginTop: space.lg, padding: 18, borderRadius: radius.xl, backgroundColor: color.surface, borderWidth: 1, borderColor: color.border },
  title: { fontFamily: font.ui, fontSize: 15, lineHeight: 21, color: color.ink },
  body: { fontFamily: font.ui, fontSize: 13, lineHeight: 18, color: color.muted },
});
