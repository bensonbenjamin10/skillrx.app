import type { Reminder } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { Button, Screen } from '@skillrx/ui';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ChannelRow } from '../first-win/ChannelRow';
import { NotificationsOff } from '../first-win/NotificationsOff';
import { DEFAULT_TIME, timeLabel } from '../first-win/reminder';
import { ReminderChannels } from '../first-win/ReminderChannels';
import { ReminderPicker } from '../first-win/ReminderPicker';
import { useSaveReminder } from '../first-win/useSaveReminder';
import { onboardingError } from '../onboarding/errors';
import { FrameTop } from '../onboarding/FrameTop';
import { StateView } from '../onboarding/StateView';
import { useSession } from '../session/context';

type Load = { state: 'loading' } | { state: 'failed'; message: string } | { state: 'ready'; reminder: Reminder | null };

const back = () => (router.canGoBack() ? router.back() : router.replace('/today'));

/**
 * Me → Reminder: change the daily reminder's time and channels, or turn it off. Reuses the first win's picker and
 * channels; push is asked for only if the doctor turns it on, and saved on only when the device allows it.
 */
export function ReminderScreen() {
  const { client } = useSession();
  const [load, setLoad] = useState<Load>({ state: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const { saving, save, turnOff, pushSupported, openSettings } = useSaveReminder();
  const [time, setTime] = useState(DEFAULT_TIME);
  const [whatsapp, setWhatsapp] = useState(false);
  const [pushOn, setPushOn] = useState(false);
  // The "Daily reminder" switch (round 2, A32): off, no time is chosen and Save turns the reminder off.
  const [on, setOn] = useState(true);

  useEffect(() => {
    let live = true;
    client.path
      .getProfile()
      .then(({ profile }) => {
        if (!live) return;
        const r = profile?.reminder ?? null;
        setTime(r?.time ?? DEFAULT_TIME);
        setWhatsapp(r?.whatsapp ?? false);
        setPushOn(r ? r.push : pushSupported);
        setOn(!!r);
        setLoad({ state: 'ready', reminder: r });
      })
      .catch((e: unknown) => live && setLoad({ state: 'failed', message: onboardingError(e) }));
    return () => {
      live = false;
    };
  }, [client, attempt, pushSupported]);
  const retry = useCallback(() => {
    setLoad({ state: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  if (load.state !== 'ready')
    return (
      <Screen kind="form" card>
        <StateView error={load.state === 'failed' ? load.message : null} onRetry={retry} />
        <Button label="Back" variant="link" onPress={back} />
      </Screen>
    );

  const busy = saving.state === 'saving';
  const footer =
    saving.state === 'notificationsOff' ? null : (
      <View style={styles.footer}>
        {saving.state === 'failed' ? <Text style={styles.error} accessibilityRole="alert">{saving.message}</Text> : null}
        <Button
          label={busy ? 'Saving…' : 'Save'}
          onPress={() => {
            if (on) void save(time, { push: pushOn, whatsapp }).then((ok) => ok && back());
            else if (load.reminder) void turnOff().then((ok) => ok && back());
            else back();
          }}
          busy={busy}
        />
        <Button label="Cancel" variant="link" onPress={back} disabled={busy} />
      </View>
    );
  return (
    <Screen kind="form" card footer={footer}>
      <FrameTop onBack={busy ? undefined : back} />
      <Text accessibilityRole="header" style={styles.h1}>Your daily reminder</Text>
      <Text style={styles.lede}>{on ? `Rx reminds you at ${timeLabel(time)}.` : 'Reminders are off.'}</Text>
      {saving.state === 'notificationsOff' ? (
        <NotificationsOff onSettings={openSettings} onContinue={back} />
      ) : (
        <>
          <View style={styles.toggle}>
            <ChannelRow label="Daily reminder" checked={on} onToggle={() => setOn((v) => !v)} />
          </View>
          <Text accessibilityRole="header" style={[styles.h2, !on && styles.dim]}>When should I remind you?</Text>
          <ReminderPicker time={time} onTime={setTime} disabled={!on} />
          {on ? <ReminderChannels whatsapp={whatsapp} onWhatsapp={() => setWhatsapp((w) => !w)} pushOn={pushOn} onPush={() => setPushOn((p) => !p)} pushSupported={pushSupported} /> : null}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: { marginTop: space.lg, fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, letterSpacing: -0.3, color: color.ink },
  lede: { marginTop: space.sm, fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.textSecondary },
  h2: { marginTop: 26, fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink },
  toggle: { marginTop: space.xl },
  dim: { color: color.muted },
  footer: { gap: 6 },
  error: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.danger, textAlign: 'center' },
});
