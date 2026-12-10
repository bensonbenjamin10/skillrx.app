import { color, font, space } from '@skillrx/tokens';
import { Button, Screen } from '@skillrx/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { StateView } from '../onboarding/StateView';
import { ChannelRow } from './ChannelRow';
import { NotificationsOff } from './NotificationsOff';
import { DEFAULT_TIME } from './reminder';
import { ReminderPicker } from './ReminderPicker';
import { useFirstWin } from './useFirstWin';
import { WinStats } from './WinStats';

const toToday = () => router.replace('/today');

/**
 * Spine step 9 (board "First win and reminder"): first topic done, what the doctor did in it, and when Rx should
 * remind them. Notifications are asked for only after this, and only if they chose them. Phone edge to edge; tablet on
 * a card; web in the form column.
 */
export function FirstWinScreen({ slug }: { slug: string }) {
  const { load, saving, setReminder, retry, notificationsSupported, openSettings } = useFirstWin(slug);
  const [time, setTime] = useState(DEFAULT_TIME);
  const [whatsapp, setWhatsapp] = useState(false);
  const [pushOn, setPushOn] = useState(notificationsSupported);

  if (load.state !== 'ready')
    return (
      <Screen kind="form" card>
        <StateView error={load.state === 'failed' ? load.message : null} onRetry={retry} />
        {load.state === 'failed' ? <Button label="Go to my path" variant="link" onPress={toToday} /> : null}
      </Screen>
    );

  const busy = saving.state === 'saving';
  const onSet = () => void setReminder(time, { push: pushOn, whatsapp }).then((go) => go && toToday());
  const footer =
    saving.state === 'notificationsOff' ? null : (
      <View style={styles.footer}>
        {saving.state === 'failed' ? <Text style={styles.error} accessibilityRole="alert">{saving.message}</Text> : null}
        <Button label={busy ? 'Saving…' : 'Set reminder and see my path'} onPress={onSet} disabled={busy} />
        <Button label="Not now" variant="link" onPress={toToday} disabled={busy} />
      </View>
    );
  return (
    <Screen kind="form" card footer={footer}>
      <Text accessibilityRole="header" style={styles.h1}>{load.name ? `First topic done, ${load.name}.` : 'First topic done.'}</Text>
      <Text style={styles.lede}>That's how every day works: a short recall, one topic, a few questions.</Text>
      <WinStats summary={load.win.summary} />
      {saving.state === 'notificationsOff' ? (
        <NotificationsOff onSettings={openSettings} onContinue={toToday} />
      ) : (
        <>
          <Text accessibilityRole="header" style={styles.h2}>When should I remind you?</Text>
          <ReminderPicker time={time} onTime={setTime} />
          <View style={styles.channels}>
            <ChannelRow label="Also remind me on WhatsApp" hint="One message a day with 3 recall questions. Stop any time." checked={whatsapp} onToggle={() => setWhatsapp((w) => !w)} />
            {notificationsSupported ? <ChannelRow label={Platform.OS === 'web' ? 'As a browser notification' : 'As an app notification'} checked={pushOn} onToggle={() => setPushOn((p) => !p)} /> : null}
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: { marginTop: space.xxxl, fontFamily: font.heading, fontSize: 28, lineHeight: 34, letterSpacing: -0.3, color: color.ink },
  lede: { marginTop: space.sm, fontFamily: font.ui, fontSize: 16, lineHeight: 23, color: color.textSecondary },
  h2: { marginTop: 26, fontFamily: font.heading, fontSize: 18, color: color.ink },
  channels: { marginTop: 14, gap: space.sm },
  footer: { gap: 6 },
  error: { fontFamily: font.ui, fontSize: 13, lineHeight: 18, color: color.danger, textAlign: 'center' },
});
