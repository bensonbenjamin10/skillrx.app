import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { Linking, Platform } from 'react-native';
import { messageId } from './opens';
import type { PushAccess, PushAnswer } from './port';

/**
 * The EAS project the Expo push service addresses this app by: `extra.eas.projectId` in the app config (set by
 * `eas init`), or `EXPO_PUBLIC_EAS_PROJECT_ID` at build time. Without it there is no push token to register
 * (docs/domains/messaging.md: an owner action).
 */
const projectId = (): string | undefined =>
  (Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined)?.eas?.projectId || process.env.EXPO_PUBLIC_EAS_PROJECT_ID || undefined;

let warned = false;
/** Notifications already handed to the app, so the launch tap is not replayed on every mount. */
const opened = new Set<string>();

/** This install's Expo push token, once notifications are allowed. Null, with one typed warning, when there is none. */
async function token(): Promise<PushAnswer['device']> {
  const id = projectId();
  if (!id) {
    if (!warned) console.warn('PUSH_NO_PROJECT_ID: no EAS project id (extra.eas.projectId or EXPO_PUBLIC_EAS_PROJECT_ID); push is not registered');
    warned = true;
    return null;
  }
  try {
    const { data } = await Notifications.getExpoPushTokenAsync({ projectId: id });
    return { platform: Platform.OS === 'ios' ? 'ios' : 'android', token: data };
  } catch {
    // The push service could not issue a token (no network, a simulator): the yes stands; registering waits.
    console.warn('PUSH_TOKEN_UNAVAILABLE: the push service did not issue a token');
    return null;
  }
}

/** The native notifications adapter: expo-notifications behind the app's own port. */
export const push: PushAccess = {
  supported: true,
  async ask(): Promise<PushAnswer> {
    let granted = false;
    try {
      const current = await Notifications.getPermissionsAsync();
      granted = (current.granted || !current.canAskAgain ? current : await Notifications.requestPermissionsAsync()).granted;
    } catch {
      return { status: 'unavailable', device: null };
    }
    if (!granted) return { status: 'denied', device: null };
    return { status: 'granted', device: await token() };
  },
  async permission() {
    try {
      const p = await Notifications.getPermissionsAsync();
      return p.granted ? 'granted' : p.canAskAgain ? 'undetermined' : 'denied';
    } catch {
      return 'unavailable';
    }
  },
  async current(): Promise<PushAnswer['device']> {
    try {
      if (!(await Notifications.getPermissionsAsync()).granted) return null;
    } catch {
      return null;
    }
    return token();
  },
  onOpen(open) {
    const go = (r: Notifications.NotificationResponse | null) => {
      if (!r || opened.has(r.notification.request.identifier)) return;
      opened.add(r.notification.request.identifier);
      // Handled: the platform forgets it too, so a later launch or a remount never replays this tap.
      try {
        Notifications.clearLastNotificationResponse();
      } catch {
        // Nothing to clear on this platform: the set above still hands it over once.
      }
      const data = r.notification.request.content.data as { url?: unknown; m?: unknown } | undefined;
      // Only an app route: a notification never sends the app to an outside address.
      if (typeof data?.url === 'string' && /^\/[a-z0-9/-]*$/.test(data.url)) open(data.url, messageId(data.m));
    };
    void Notifications.getLastNotificationResponseAsync().then(go).catch(() => undefined);
    const sub = Notifications.addNotificationResponseReceivedListener(go);
    return () => sub.remove();
  },
  openSettings: () => void Linking.openSettings(),
};
