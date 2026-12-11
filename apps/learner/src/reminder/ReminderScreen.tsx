import type { Reminder } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { Button, Screen } from '@skillrx/ui';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NotificationsOff } from '../first-win/NotificationsOff';
import { DEFAULT_TIME, timeLabel } from '../first-win/reminder';
import { ReminderChannels } from '../first-win/ReminderChannels';
import { ReminderPicker } from '../first-win/ReminderPicker';
import { useSaveReminder } from '../first-win/useSaveReminder';
import { onboardingError } from '../onboarding/errors';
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
  // Which action is in flight: it shows the spinner; the others wait (disabled) until it answers.
  const [doing, setDoing] = useState<'save' | 'off'>('save');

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
          label={busy && doing === 'save' ? 'Saving…' : 'Save reminder'}
          onPress={() => {
            setDoing('save');
            void save(time, { push: pushOn, whatsapp }).then((ok) => ok && back());
          }}
          busy={busy && doing === 'save'}
          disabled={busy && doing !== 'save'}
        />
        {load.reminder ? (
          <Button
            label={busy && doing === 'off' ? 'Turning off…' : 'Turn off reminder'}
            variant="link"
            onPress={() => {
              setDoing('off');
              void turnOff().then((ok) => ok && back());
            }}
            busy={busy && doing === 'off'}
            disabled={busy && doing !== 'off'}
          />
        ) : null}
        <Button label="Cancel" variant="link" onPress={back} disabled={busy} />
      </View>
    );
  return (
    <Screen kind="form" card footer={footer}>
      <Text accessibilityRole="header" style={styles.h1}>Your daily reminder</Text>
      <Text style={styles.lede}>{load.reminder ? `Rx reminds you at ${timeLabel(load.reminder.time)}.` : 'Reminders are off.'}</Text>
      {saving.state === 'notificationsOff' ? (
        <NotificationsOff onSettings={openSettings} onContinue={back} />
      ) : (
        <>
          <Text accessibilityRole="header" style={styles.h2}>When should I remind you?</Text>
          <ReminderPicker time={time} onTime={setTime} />
          <ReminderChannels whatsapp={whatsapp} onWhatsapp={() => setWhatsapp((w) => !w)} pushOn={pushOn} onPush={() => setPushOn((p) => !p)} pushSupported={pushSupported} />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: { marginTop: space.xxxl, fontFamily: font.heading, fontSize: type.display.size, lineHeight: type.display.line, letterSpacing: -0.3, color: color.ink },
  lede: { marginTop: space.sm, fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.textSecondary },
  h2: { marginTop: 26, fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink },
  footer: { gap: 6 },
  error: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.danger, textAlign: 'center' },
});
