import { color, font, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { ChannelRow } from './ChannelRow';

interface Props {
  whatsapp: boolean;
  /** She replied STOP on WhatsApp: the row is off and says how to get it back (Me → Notifications only). */
  stopped?: boolean;
  /** Notifications are off in the system settings: the app row is shown off and dim (Me → Notifications only). */
  pushDenied?: boolean;
  onWhatsapp: () => void;
  pushOn: boolean;
  onPush: () => void;
  /** False on the web: no push option and no browser prompt; reminders come by WhatsApp. */
  pushSupported: boolean;
}

/** Only her START reply brings the WhatsApp reminder back (Twilio holds a STOP until then; engagement.md). */
const STOPPED_HINT = 'You replied STOP on WhatsApp, so it’s off. Reply START there to get it again.';

/** How Rx reminds the doctor (first win, and Me → Notifications): WhatsApp, and app notifications where the app can push. */
export function ReminderChannels({ whatsapp, stopped, pushDenied, onWhatsapp, pushOn, onPush, pushSupported }: Props) {
  return (
    <View style={styles.channels}>
      {stopped ? (
        <ChannelRow label="Also remind me on WhatsApp" hint={STOPPED_HINT} checked={false} onToggle={onWhatsapp} locked />
      ) : (
        <ChannelRow label="Also remind me on WhatsApp" hint="The same reminder on WhatsApp. Reply STOP to stop." checked={whatsapp} onToggle={onWhatsapp} />
      )}
      {pushSupported ? (
        <ChannelRow label="As an app notification" checked={pushOn && !pushDenied} onToggle={onPush} disabled={pushDenied} />
      ) : (
        <Text style={styles.note}>On the web, reminders come by WhatsApp. Install the app for notifications.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  channels: { marginTop: 14, gap: space.sm },
  note: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
