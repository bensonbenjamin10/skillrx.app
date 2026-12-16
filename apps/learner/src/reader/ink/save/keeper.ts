import { EMPTY_QUEUE, type InkQueue } from './queue';
import type { InkShelf } from './shelf';

const LONGEST_WAIT_MS = 30_000;
const backoff = (n: number) => Math.min(LONGEST_WAIT_MS, 1000 * 2 ** n);

export interface KeeperDeps {
  shelf: Pick<InkShelf, 'load' | 'keep'>;
  doctorId: string;
  wait: (ms: number) => Promise<void>;
  log: (code: string) => void;
}

/**
 * Keeps the saver's queue on the device for one doctor (R1-168; review M1). The queue kept there is read first, and
 * nothing is written until it has been (a stroke made meanwhile never overwrites it); a read that fails is tried again,
 * and the ink waits in the app meanwhile. `keep` writes the newest queue and resolves once the device holds it (or a later
 * one). What the device holds (`held`) moves only after a write succeeds: a write that fails is logged
 * (`READER_PEN_KEEP_FAILED`) and tried again with every body rewritten, so a change is never named without its body and
 * never let go as lost because of our own failed write.
 */
export function createKeeper({ shelf, doctorId, wait, log }: KeeperDeps) {
  let held: InkQueue = EMPTY_QUEUE;
  let target: InkQueue = EMPTY_QUEUE;
  let loaded = false;
  let stopped = false;
  let writing = false;
  let current: Promise<void> = Promise.resolve();
  let ready: () => void = () => {};
  const isReady = new Promise<void>((r) => (ready = r));

  async function write(): Promise<void> {
    try {
      for (let fails = 0; !stopped && held !== target; ) {
        const q = target;
        try {
          await shelf.keep(doctorId, held, q);
          held = q;
          fails = 0;
        } catch {
          log('READER_PEN_KEEP_FAILED');
          // Not known to be there: every body is written again next time.
          held = { sends: held.sends, bodies: new Map() };
          await wait(backoff(fails++));
        }
      }
    } finally {
      // Cleared before the promise settles, so a `keep` after the last check starts a new write (no lost wake-up).
      writing = false;
    }
  }
  const flush = (): Promise<void> => {
    if (!writing) {
      writing = true;
      current = write();
    }
    return current;
  };

  return {
    /**
     * Reads the kept queue (trying again until it can) and hands it to `restored` before any write goes, so the first
     * write already holds it. Null once stopped.
     */
    load: async (restored: (q: InkQueue) => void): Promise<InkQueue | null> => {
      for (let n = 0; !stopped; n++) {
        try {
          const q = await shelf.load(doctorId);
          if (stopped) return null;
          held = q;
          loaded = true;
          restored(q);
          ready();
          return q;
        } catch {
          log('READER_PEN_LOAD_FAILED');
          await wait(backoff(n));
        }
      }
      return null;
    },
    keep: (q: InkQueue): Promise<void> => {
      if (stopped) return Promise.resolve();
      target = q;
      return loaded ? flush() : isReady.then(flush);
    },
    /** Something is waiting to be written (or being written). */
    pending: (): boolean => held !== target,
    stop: () => {
      stopped = true;
      ready();
    },
  };
}
