import { deviceStore } from '../../../session/deviceStore';
import { parseUnsent, serializeUnsent, type UnsentRun } from './lessonQueue';

const store = deviceStore('skillrx.lessons.v1');

/**
 * Lesson runs waiting to sync, kept on this device for the signed-in doctor like answers (../../waitingStore): they
 * outlive a closed note or a restarted app and are deleted on sign-out. A store that cannot be read or written keeps
 * nothing; the run still waits in the open note.
 */
export const lessonStore = {
  load: (doctorId: string): Promise<UnsentRun[]> => store.queued(async () => parseUnsent(await store.read().catch(() => null), doctorId)),
  update: (doctorId: string, change: (q: UnsentRun[]) => UnsentRun[]): Promise<void> =>
    store
      .queued(async () => {
        const next = change(parseUnsent(await store.read(), doctorId));
        await store.write(next.length ? serializeUnsent(doctorId, next) : null);
      })
      .catch(() => undefined),
};
