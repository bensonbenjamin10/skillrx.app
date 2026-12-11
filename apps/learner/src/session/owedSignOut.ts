import { SignOutBody } from '@skillrx/contracts';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const KEY = 'skillrx.owed-sign-out.v1';
const web = Platform.OS === 'web';

/**
 * A sign-out the server never got (the doctor signed out offline) that carried this install's push token: kept so a
 * later start sends it again, or the install would keep getting the signed-out doctor's reminders. Phone and tablet
 * only (the web has no push); it outlives the sign-out on purpose, so it is not one of the per-doctor stores.
 */
export const owedSignOut = {
  async load(): Promise<SignOutBody | null> {
    if (web) return null;
    try {
      const raw = await SecureStore.getItemAsync(KEY);
      const r = raw ? SignOutBody.safeParse(JSON.parse(raw)) : null;
      return r?.success ? r.data : null;
    } catch {
      return null;
    }
  },
  async save(body: SignOutBody): Promise<void> {
    if (!web) await SecureStore.setItemAsync(KEY, JSON.stringify(body)).catch(() => undefined);
  },
  async clear(): Promise<void> {
    if (!web) await SecureStore.deleteItemAsync(KEY).catch(() => undefined);
  },
};
