import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { notificationsOffCopy } from '../first-win/reminder';

/**
 * Notifications are off in the system settings and the app is her only way to be reminded (board NotifPushOff): what
 * that means, Settings where the platform has them, and WhatsApp instead (turned on in the form; Save keeps it). No
 * WhatsApp offer after a STOP.
 */
export function PushOffPanel({ onSettings, onWhatsapp }: { onSettings: (() => void) | null; onWhatsapp: (() => void) | null }) {
  const c = notificationsOffCopy(onSettings !== null);
  const body = onWhatsapp ? c.body : c.body.replace(', or get your daily reminder on WhatsApp instead.', '.');
  return (
    <View style={styles.panel}>
      <Text style={styles.title}>{c.title}</Text>
      <Text style={styles.body}>{body}</Text>
      <View style={styles.row}>
        {onSettings ? <Button size="md" label="Open Settings" onPress={onSettings} style={styles.equal} /> : null}
        {onWhatsapp ? <Button variant="secondary" size="md" label="Use WhatsApp" onPress={onWhatsapp} style={styles.equal} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { marginTop: space.lg, backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.md, paddingVertical: 14, paddingHorizontal: space.lg, gap: 4 },
  title: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  body: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.textSecondary },
  row: { marginTop: space.sm, flexDirection: 'row', gap: space.sm },
  equal: { flex: 1 },
});
