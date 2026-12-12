import { color, font, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { OnboardingFrame } from '../onboarding/OnboardingFrame';
import { StateView } from '../onboarding/StateView';
import { NotificationsOff } from './NotificationsOff';
import { DEFAULT_TIME } from './reminder';
import { ReminderChannels } from './ReminderChannels';
import { ReminderPicker } from './ReminderPicker';
import { useFirstWin } from './useFirstWin';
import { WinStats } from './WinStats';

const toToday = () => router.replace('/today');

/**
 * Spine step 9 (board "First win and reminder"): first topic done, what the doctor did in it, and when Rx should
 * remind them. Notifications are asked for only after this, and only if they chose them. The last of the four setup
 * steps, in their frame (round 2, A08, A35): phone edge to edge; tablet on a card; web beside the steps panel.
 */
export function FirstWinScreen({ slug }: { slug: string }) {
  const { load, saving, save, retry, pushSupported, openSettings } = useFirstWin(slug);
  const [time, setTime] = useState(DEFAULT_TIME);
  const [whatsapp, setWhatsapp] = useState(false);
  const [pushOn, setPushOn] = useState(pushSupported);

  if (load.state === 'notFinished') return <Redirect href="/today" />;
  if (load.state !== 'ready')
    return (
      <OnboardingFrame step={4}>
        <StateView error={load.state === 'failed' ? load.message : null} onRetry={retry} />
        {load.state === 'failed' ? <Button label="Go to my path" variant="link" onPress={toToday} /> : null}
      </OnboardingFrame>
    );

  const busy = saving.state === 'saving';
  const onSet = () => void save(time, { push: pushOn, whatsapp }).then((go) => go && toToday());
  const footer =
    saving.state === 'notificationsOff' ? null : (
      <View style={styles.footer}>
        {saving.state === 'failed' ? <Text style={styles.error} accessibilityRole="alert">{saving.message}</Text> : null}
        <Button label={busy ? 'Saving…' : 'Set reminder'} onPress={onSet} busy={busy} />
        <Button label="Not now" variant="link" onPress={toToday} disabled={busy} />
      </View>
    );
  return (
    // "Set reminder" follows the times and channels it commits, never pinned above them (round 4, R4-02).
    <OnboardingFrame step={4} footer={footer} pinFooter={false}>
      <Text accessibilityRole="header" style={styles.h1}>{load.name ? `First topic done, ${load.name.replace(/ /g, '\u00a0')}` : 'First topic done'}</Text>
      <Text style={styles.lede}>That’s how every day works: a short recall, one topic, a few questions.</Text>
      <WinStats summary={load.summary} cards={load.cards} />
      {saving.state === 'notificationsOff' ? (
        <NotificationsOff onSettings={openSettings} onContinue={toToday} />
      ) : (
        <>
          <Text accessibilityRole="header" style={styles.h2}>When should I remind you?</Text>
          <ReminderPicker time={time} onTime={setTime} />
          <ReminderChannels whatsapp={whatsapp} onWhatsapp={() => setWhatsapp((w) => !w)} pushOn={pushOn} onPush={() => setPushOn((p) => !p)} pushSupported={pushSupported} />
        </>
      )}
    </OnboardingFrame>
  );
}

const styles = StyleSheet.create({
  h1: { marginTop: space.xxl, fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, letterSpacing: -0.3, color: color.ink },
  lede: { marginTop: space.sm, fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.textSecondary },
  h2: { marginTop: 26, fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink },
  footer: { gap: 6 },
  error: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.danger, textAlign: 'center' },
});
