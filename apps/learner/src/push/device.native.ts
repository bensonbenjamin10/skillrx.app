import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { Linking, Platform } from 'react-native';
import type { PushAccess, PushAnswer } from './port';

/** The EAS project the Expo push service addresses this app by; without it there is no push token to register. */
const projectId = (): string | undefined => (Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined)?.eas?.projectId;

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
    const id = projectId();
    if (!id) return { status: 'granted', device: null };
    try {
      const { data } = await Notifications.getExpoPushTokenAsync({ projectId: id });
      return { status: 'granted', device: { platform: Platform.OS === 'ios' ? 'ios' : 'android', token: data } };
    } catch {
      // The push service could not issue a token (no network, a simulator): the yes stands; registering waits.
      return { status: 'granted', device: null };
    }
  },
  openSettings: () => void Linking.openSettings(),
};
