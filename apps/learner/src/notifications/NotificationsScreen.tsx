import type { NotificationSettings } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { Screen, Toast } from '@skillrx/ui';
import { router, usePreventRemove } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { ChannelRow } from '../first-win/ChannelRow';
import { ReminderChannels } from '../first-win/ReminderChannels';
import { ReminderPicker } from '../first-win/ReminderPicker';
import { FrameTop } from '../onboarding/FrameTop';
import { StateView } from '../onboarding/StateView';
import { NotificationsFooter } from './NotificationsFooter';
import { NudgeSwitches } from './NudgeSwitches';
import { PausedPanel } from './PausedPanel';
import { PauseSection } from './PauseSection';
import { PushOffPanel } from './PushOffPanel';
import { changed, type Form, formOf, reaches } from './save';
import { useNotifications } from './useNotifications';
import { NO_CHANNEL, NO_CHANNEL_WEB, notificationsLede } from './words';

const back = () => (router.canGoBack() ? router.back() : router.replace('/today'));

/**
 * Me → Notifications (R1-212, boards NotifPhone, NotifTablet, NotifWeb and the states): the daily reminder (time,
 * WhatsApp, app notification), the comeback and wins switches, and a pause. Replaces Me → Reminder.
 */
export function NotificationsScreen() {
  const n = useNotifications();
  if (n.load.state !== 'ready')
    return (
      <Screen kind="form" card>
        <FrameTop onBack={back} />
        <StateView error={n.load.state === 'failed' ? n.load.message : null} onRetry={n.retry} />
      </Screen>
    );
  return <Loaded n={n} settings={n.load.settings} />;
}

function Loaded({ n, settings }: { n: ReturnType<typeof useNotifications>; settings: NotificationSettings }) {
  const [form, setForm] = useState<Form>(() => formOf(settings, n.pushSupported));
  const [asking, setAsking] = useState<(() => void) | null>(null);
  const mounted = useRef(true);
  useEffect(() => () => void (mounted.current = false), []);
  const set = (patch: Partial<Form>) => setForm((f) => ({ ...f, ...patch }));
  const saving = n.busy === 'save';
  const dirty = changed(form, formOf(settings, n.pushSupported));
  // Back, a swipe or the browser's Back with changes unsaved asks first; while saving it waits for the answer.
  const allow = usePreventRemove(dirty || saving, ({ repeat }) => !saving && setAsking(() => repeat));
  const stopped = settings.whatsappStopped;
  const pausedUntil = settings.pausedUntil ? new Date(settings.pausedUntil) : null;
  const reach = reaches(form, settings, n.pushSupported, n.pushDenied);
  const onSave = () =>
    void n.save(form, settings).then((ok) => {
      if (!ok || !mounted.current) return;
      allow();
      back();
    });
  const leave = () => {
    allow();
    if (asking) asking();
    else back();
  };
  const footer = <NotificationsFooter saving={saving} busy={n.busy !== null} error={n.error?.at === 'save' ? n.error.message : null} asking={asking !== null} onSave={onSave} onCancel={back} onDiscard={leave} />;
  return (
    <Screen kind="form" card footer={footer} overlay={<Toast text={n.toast} onDone={n.hideToast} />}>
      <FrameTop onBack={saving ? undefined : back} />
      <Text accessibilityRole="header" style={styles.h1}>Notifications</Text>
      <Text style={styles.lede}>{notificationsLede(settings.reminder, form.on, form.time, reach)}</Text>
      {pausedUntil ? <PausedPanel until={pausedUntil} busy={n.busy !== null} resuming={n.busy === 'resume'} onResume={n.resume} /> : null}
      {form.on && form.pushOn && n.pushDenied && !form.whatsapp ? <PushOffPanel onSettings={n.openSettings} onWhatsapp={stopped ? null : () => set({ whatsapp: true })} /> : null}
      <View style={styles.toggle}>
        <ChannelRow label="Daily reminder" checked={form.on} onToggle={() => set({ on: !form.on })} />
      </View>
      <Text accessibilityRole="header" style={[styles.h2, !form.on && styles.dim]}>When should I remind you?</Text>
      <ReminderPicker time={form.time} onTime={(time) => set({ time })} disabled={!form.on} />
      {form.on ? (
        <ReminderChannels
          whatsapp={form.whatsapp}
          stopped={stopped}
          pushDenied={n.pushDenied}
          onWhatsapp={() => set({ whatsapp: !form.whatsapp })}
          pushOn={form.pushOn}
          onPush={() => set({ pushOn: !form.pushOn })}
          pushSupported={n.pushSupported}
        />
      ) : null}
      {form.on && !reach ? <Text style={styles.warn}>{n.pushSupported ? NO_CHANNEL : NO_CHANNEL_WEB}</Text> : null}
      <NudgeSwitches comeback={form.comeback} wins={form.wins} onComeback={() => set({ comeback: !form.comeback })} onWins={() => set({ wins: !form.wins })} web={Platform.OS === 'web'} />
      <PauseSection busy={n.busy !== null} pausing={n.busy === 'pause' ? n.pausing : null} error={n.error?.at === 'pause' ? n.error.message : null} onPause={n.pause} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: { marginTop: space.lg, fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, letterSpacing: -0.3, color: color.ink },
  lede: { marginTop: space.sm, fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.textSecondary },
  h2: { marginTop: 26, fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink },
  toggle: { marginTop: space.xl },
  dim: { color: color.muted },
  warn: { marginTop: space.sm, fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.danger },
});
