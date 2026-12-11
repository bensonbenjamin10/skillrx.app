import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { forgetOnSignOut } from '../session/signedOut';
import { parseWaiting, serializeWaiting, type Waiting } from './waiting';

const KEY = 'skillrx.answers.v1';
const web = Platform.OS === 'web';

async function read(): Promise<string | null> {
  return web ? (globalThis.localStorage?.getItem(KEY) ?? null) : SecureStore.getItemAsync(KEY);
}
async function write(raw: string | null): Promise<void> {
  if (web) {
    if (raw === null) globalThis.localStorage?.removeItem(KEY);
    else globalThis.localStorage?.setItem(KEY, raw);
  } else if (raw === null) await SecureStore.deleteItemAsync(KEY);
  else await SecureStore.setItemAsync(KEY, raw);
}

// One write at a time, so two answers failing together cannot overwrite each other's read-modify-write.
let chain: Promise<unknown> = Promise.resolve();
const queued = <T,>(f: () => Promise<T>): Promise<T> => {
  const next = chain.then(f, f);
  chain = next.catch(() => undefined);
  return next;
};

/**
 * Answers waiting to sync, kept on this device for the signed-in doctor (web: localStorage; phone and tablet: the
 * keychain / keystore the app already uses, no new native module). They outlive a closed note or a restarted app, and
 * are deleted on sign-out. A store that cannot be read or written keeps nothing; the answer still waits in the reader.
 */
export const waitingStore = {
  load: (doctorId: string): Promise<Waiting[]> => queued(async () => parseWaiting(await read().catch(() => null), doctorId)),
  update: (doctorId: string, change: (q: Waiting[]) => Waiting[]): Promise<void> =>
    queued(async () => {
      const next = change(parseWaiting(await read(), doctorId));
      await write(next.length ? serializeWaiting(doctorId, next) : null);
    }).catch(() => undefined),
};

forgetOnSignOut(() => void queued(() => write(null)).catch(() => undefined));
