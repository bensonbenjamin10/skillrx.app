import { deviceStore } from '../../session/deviceStore';
import { forgetOnSignOut } from '../../session/signedOut';
import { parseDrafts, serializeDrafts, type ReportDraft } from './draft';

/** Signed out with a report open: the reader goes after the store is emptied, and must not write her words back. */
let left = false;
forgetOnSignOut(() => void (left = true));
const store = deviceStore('skillrx.reports.v1');

/** Reports begun and not sent, kept on this device for the signed-in doctor like answers (../waitingStore) and deleted on sign-out. */
export const draftStore = {
  load: (doctorId: string): Promise<ReportDraft[]> => {
    left = false;
    return store.queued(async () => parseDrafts(await store.read().catch(() => null), doctorId));
  },
  update: (doctorId: string, change: (all: ReportDraft[]) => ReportDraft[]): Promise<void> =>
    store
      .queued(async () => {
        if (left) return;
        const next = change(parseDrafts(await store.read(), doctorId));
        await store.write(next.length ? serializeDrafts(doctorId, next) : null);
      })
      .catch(() => undefined),
};
