import { color, font, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { ChannelRow } from './ChannelRow';

interface Props {
  whatsapp: boolean;
  onWhatsapp: () => void;
  pushOn: boolean;
  onPush: () => void;
  /** False on the web: no push option and no browser prompt; reminders come by WhatsApp. */
  pushSupported: boolean;
}

/** How Rx reminds the doctor (first win, and Me → Reminder): WhatsApp, and app notifications where the app can push. */
export function ReminderChannels({ whatsapp, onWhatsapp, pushOn, onPush, pushSupported }: Props) {
  return (
    <View style={styles.channels}>
      <ChannelRow label="Also remind me on WhatsApp" hint="One message a day with 3 recall questions. Stop any time." checked={whatsapp} onToggle={onWhatsapp} />
      {pushSupported ? (
        <ChannelRow label="As an app notification" checked={pushOn} onToggle={onPush} />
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
