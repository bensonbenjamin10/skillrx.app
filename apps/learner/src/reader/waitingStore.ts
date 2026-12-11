import { deviceStore } from '../session/deviceStore';
import { parseWaiting, serializeWaiting, type Waiting } from './waiting';

const store = deviceStore('skillrx.answers.v1');

/**
 * Answers waiting to sync, kept on this device for the signed-in doctor (web: localStorage; phone and tablet: the
 * keychain / keystore the app already uses, no new native module). They outlive a closed note or a restarted app, and
 * are deleted on sign-out. A store that cannot be read or written keeps nothing; the answer still waits in the reader.
 */
export const waitingStore = {
  load: (doctorId: string): Promise<Waiting[]> => store.queued(async () => parseWaiting(await store.read().catch(() => null), doctorId)),
  update: (doctorId: string, change: (q: Waiting[]) => Waiting[]): Promise<void> =>
    store
      .queued(async () => {
        const next = change(parseWaiting(await store.read(), doctorId));
        await store.write(next.length ? serializeWaiting(doctorId, next) : null);
      })
      .catch(() => undefined),
};
