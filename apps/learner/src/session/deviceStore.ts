import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { forgetOnSignOut } from './signedOut';

const web = Platform.OS === 'web';

/** One stored value on this device and its writes, one at a time. */
export interface DeviceStore {
  /** Runs `f` after every earlier read-modify-write of this value, so two changes at once cannot overwrite each other. */
  queued: <T>(f: () => Promise<T>) => Promise<T>;
  read: () => Promise<string | null>;
  /** `null` deletes it. */
  write: (raw: string | null) => Promise<void>;
}

/**
 * Something the app keeps on this device for the signed-in doctor until it is sent (answers, recall ratings): web
 * localStorage; phone and tablet the keychain / keystore store the app already uses (`expo-secure-store`, no new native
 * module; keep values under 2 KB). Deleted on sign-out. Callers keep the doctor's id inside the value.
 */
const readKey = async (key: string): Promise<string | null> => (web ? (globalThis.localStorage?.getItem(key) ?? null) : SecureStore.getItemAsync(key));
const writeKey = async (key: string, raw: string | null): Promise<void> => {
  if (web) {
    if (raw === null) globalThis.localStorage?.removeItem(key);
    else globalThis.localStorage?.setItem(key, raw);
  } else if (raw === null) await SecureStore.deleteItemAsync(key);
  else await SecureStore.setItemAsync(key, raw);
};

export function deviceStore(key: string): DeviceStore {
  const read = (): Promise<string | null> => readKey(key);
  const write = (raw: string | null): Promise<void> => writeKey(key, raw);
  let chain: Promise<unknown> = Promise.resolve();
  const queued = <T,>(f: () => Promise<T>): Promise<T> => {
    const next = chain.then(f, f);
    chain = next.catch(() => undefined);
    return next;
  };
  forgetOnSignOut(() => void queued(() => write(null)).catch(() => undefined));
  return { queued, read, write };
}

/**
 * Values kept under one prefix, each by its own name (letters, digits, `_`, `.`, `-`): for a queue whose items are
 * too big to rewrite together on every change (ink, R1-168: one value per change, so a stroke writes a few KB, not the
 * whole queue). The same device store as `deviceStore`; its owner lists the names in a `deviceStore` value of its own
 * and deletes them on sign-out.
 */
export function deviceShelf(prefix: string): { read: (name: string) => Promise<string | null>; write: (name: string, raw: string | null) => Promise<void> } {
  return { read: (name) => readKey(`${prefix}.${name}`), write: (name, raw) => writeKey(`${prefix}.${name}`, raw) };
}
