import { INK_SYNC_CHANGES_MAX, type InkChangeBody, type InkChangeResponse, type InkSyncBody, type InkSyncResponse } from '@skillrx/contracts';
import { codeOf, failureOf, judgeAnswer, marginRefused, MAX_TRIES, tooBig, waitMs } from './policy';
import { batchOf, EMPTY_QUEUE, enqueue, unsendable, without, wireOf, type InkQueue, type Send } from './queue';

/**
 * Where saving stands for the doctor: nothing waiting or all sent (`idle`), sending, offline with changes kept on the
 * device (`offline`), or every change left waiting is on a note that stopped after `MAX_TRIES` failed tries online
 * (`failed`, until Try again, the network coming back, the app coming to the front or a note opening). A note that
 * stopped (`stuck`) does not stop the others.
 */
export type SaveState = 'idle' | 'sending' | 'offline' | 'failed';

/** What became of one send, for whoever waits on it (a Delete or Keep it on a dimmed card). */
export type SendOutcome = 'taken' | 'dropped' | 'kept';

export interface SaverDeps {
  change: (id: string, body: InkChangeBody) => Promise<InkChangeResponse>;
  sync: (body: InkSyncBody) => Promise<InkSyncResponse>;
  /** Keeps the queue on the device after every change to it; resolves once the device holds it (or a later queue). */
  keep: (q: InkQueue) => Promise<void> | void;
  online: () => boolean;
  wait: (ms: number) => Promise<void>;
  /** A typed log line (counts only, never ink). */
  log: (code: string, detail?: Record<string, unknown>) => void;
}

export interface InkSaver {
  queue: () => InkQueue;
  state: () => SaveState;
  /** Queues a send and starts sending. `body`: the change as first made (needed for an applied send). */
  add: (s: Send, body?: InkChangeBody) => void;
  /** Sends what waits. `fresh`: after Try again, the network back, the app to the front or a note opened, stops are lifted. */
  pump: (fresh?: boolean) => Promise<void>;
  /** Resolves once this send is taken or refused, or, when it cannot be sent now, once it is kept on the device. */
  outcome: (s: Send) => Promise<SendOutcome>;
  /** Strokes on this note the server will not show (refused this session). */
  refused: (topic: string) => ReadonlySet<string>;
  /** The server refused a stroke on this note for its limit; lifted by `roomMade`. */
  full: (topic: string) => boolean;
  /** This note's changes stopped after their tries ("Couldn't save your last strokes."); the others go on. */
  stuck: (topic: string) => boolean;
  /** How many of this note's sends have left the queue (taken or refused): a list asked before the last one is stale. */
  taken: (topic: string) => number;
  /** Something was erased (or an added change undone) on this note: she may write again. */
  roomMade: (topic: string) => void;
  /** The queue kept on the device, read after the app started: it goes ahead of anything queued meanwhile. */
  restore: (kept: InkQueue) => void;
  /** Called after any change to the queue, the state, the refused strokes or the full notes. */
  subscribe: (l: () => void) => () => void;
  dispose: () => void;
}

const NONE: ReadonlySet<string> = new Set();

/**
 * The doctor's ink saver (R1-168): sends the queue in order per note, one call at a time. One send alone goes by its
 * PUT; more go together by the sync route (`POST /v1/learning/ink/sync`, at most 100 or the body limit a call), each
 * answered as its PUT would be. A sync that fails as a whole never lets go of ink: a refusal (400, 403, 404…) falls
 * back to one PUT at a time, a 413 halves the batch, and a sync that gets no answer `MAX_TRIES` times also falls back to
 * PUTs, to find the change that fails. A change is let go only on its own PUT's refusal or its own result in a sync.
 * One that gets no answer `MAX_TRIES` times stops its note (`stuck`), and the other notes go on. The server holds each
 * change by its id, so a send that may have arrived is sent again unchanged (`InkService.change`). Pure of React and of
 * the device: everything it touches comes in `deps`.
 */
export function createInkSaver(deps: SaverDeps, first: InkQueue = EMPTY_QUEUE): InkSaver {
  let q = first;
  let state: SaveState = 'idle';
  let flying: ReadonlySet<Send> = new Set();
  let tries = 0;
  let busy = false;
  let current: Promise<void> = Promise.resolve();
  let again = false;
  /** The most sends one sync carries now: halved on a 413, 1 after a sync refused whole; back to 100 when all is sent. */
  let most = INK_SYNC_CHANGES_MAX;
  let disposed = false;
  let stored: Promise<void> = Promise.resolve();
  const refused = new Map<string, Set<string>>();
  const full = new Set<string>();
  const parked = new Set<string>();
  const gone = new Map<string, number>();
  /** Erases per note (L2): a `limit` answer to a send queued before the latest erase is old news. */
  const room = new Map<string, number>();
  const roomAt = new WeakMap<Send, number>();
  const waiters = new Map<Send, ((o: SendOutcome) => void)[]>();
  const listeners = new Set<() => void>();
  const emit = () => [...listeners].forEach((l) => l());

  const setQueue = (next: InkQueue) => {
    if (next === q) return;
    for (const s of q.sends) if (!next.sends.includes(s)) gone.set(s.topic, (gone.get(s.topic) ?? 0) + 1);
    q = next;
    stored = Promise.resolve(deps.keep(q)).catch(() => undefined);
  };
  /** Whoever waits on these sends is told they are kept, once the device holds them (M1). */
  const keptNow = (sends: readonly Send[]) => {
    const wait = stored;
    for (const s of sends) if (waiters.has(s)) void wait.then(() => settle(s, 'kept'));
  };
  const setState = (next: SaveState) => {
    if (next === state) return;
    state = next;
    if (next === 'offline' || next === 'failed') keptNow([...waiters.keys()]);
  };
  function settle(s: Send, o: SendOutcome) {
    const ws = waiters.get(s);
    waiters.delete(s);
    ws?.forEach((w) => w(o));
  }
  const refuse = (topic: string, ids: readonly string[]) => {
    if (!ids.length) return;
    const set = new Set(refused.get(topic) ?? []);
    ids.forEach((id) => set.add(id));
    refused.set(topic, set);
  };
  /** The sends that may go now, in order: every note's but those stopped. */
  const open = (): Send[] => q.sends.filter((s) => !parked.has(s.topic));

  /** One send answered: taken (with what it dropped) or refused for good. */
  function answered(s: Send, body: InkChangeBody | null, r: InkChangeResponse) {
    const j = judgeAnswer(body, r);
    refuse(s.topic, j.refused);
    if (j.full && (roomAt.get(s) ?? 0) >= (room.get(s.topic) ?? 0)) full.add(s.topic);
    if (r.dropped.length) deps.log('READER_PEN_DROPPED', { ...j.why });
    setQueue(without(q, [s]));
    settle(s, j.taken ? 'taken' : 'dropped');
  }
  /** Refused for good by its own answer: a note never published (`NOT_FOUND`) takes all its sends. */
  function letGo(s: Send, code: string) {
    deps.log('READER_PEN_SAVE_REFUSED', { code });
    // A core from before R1-183 refuses a margin note's `side` whole (400): the change is dropped, never retried (R1-174).
    if (marginRefused(code, q.bodies.get(s.id))) deps.log('READER_PEN_MARGIN_REFUSED', { code });
    const also = code === 'NOT_FOUND' ? q.sends.filter((w) => w.topic === s.topic && !flying.has(w)) : [];
    for (const w of [s, ...also]) {
      refuse(w.topic, (q.bodies.get(w.id)?.add ?? []).map((a) => a.id));
      settle(w, 'dropped');
    }
    setQueue(without(q, [s, ...also]));
  }
  /** A note whose change got no answer `MAX_TRIES` times stops; its changes stay on the device and the rest go on. */
  function park(s: Send, e: unknown) {
    parked.add(s.topic);
    deps.log('READER_PEN_SAVE_GAVE_UP', { code: codeOf(e), waiting: q.sends.filter((w) => w.topic === s.topic).length });
    keptNow(q.sends.filter((w) => w.topic === s.topic));
  }

  async function sendMany(many: { sends: Send[]; body: InkSyncBody['changes'] }): Promise<void> {
    flying = new Set(many.sends);
    const r = await deps.sync({ changes: many.body });
    flying = new Set();
    r.results.forEach((res, i) => {
      const s = many.sends[i];
      if (!s || !q.sends.includes(s)) return;
      if (res.ok) answered(s, q.bodies.get(s.id) ?? null, res.answer);
      else letGo(s, res.error);
    });
    if (r.resumeAt !== undefined) await deps.wait((r.retryAfterSeconds ?? 60) * 1000);
  }
  async function sendOne(s: Send): Promise<void> {
    flying = new Set([s]);
    const r = await deps.change(s.id, wireOf(q, s)!);
    flying = new Set();
    if (q.sends.includes(s)) answered(s, q.bodies.get(s.id) ?? null, r);
  }

  /** The next call: a sync of the sends that may go, or the first one's PUT. A failure is judged by what was sent. */
  async function step(next: Send[]): Promise<void> {
    const many = most > 1 && next.length > 1 ? batchOf({ sends: next, bodies: q.bodies }, most) : null;
    const batch = many && many.sends.length > 1 ? many : null;
    try {
      if (batch) await sendMany(batch);
      else await sendOne(next[0]!);
      tries = 0;
    } catch (e) {
      flying = new Set();
      const final = failureOf(e) === 'final';
      if (!final && !deps.online()) return setState('offline');
      if (batch) return batchFailed(batch.sends.length, final, e);
      if (final) return letGo(next[0]!, codeOf(e));
      if (++tries < MAX_TRIES) return deps.wait(waitMs(tries, e));
      tries = 0;
      park(next[0]!, e);
    }
  }
  /** A sync failed as a whole: nothing is let go. Smaller after a 413; one at a time after a refusal or `MAX_TRIES`. */
  async function batchFailed(size: number, final: boolean, e: unknown): Promise<void> {
    if (tooBig(e)) {
      most = Math.max(1, Math.floor(size / 2));
      deps.log('READER_PEN_SYNC_TOO_LARGE', { size });
    } else if (final || ++tries >= MAX_TRIES) {
      most = 1;
      tries = 0;
      deps.log('READER_PEN_SYNC_FAILED', { code: codeOf(e) });
    } else await deps.wait(waitMs(tries, e));
  }

  /** One loop at a time; asked again while it runs, it goes round once more, and whoever asked waits for it. */
  function run(): Promise<void> {
    if (busy) {
      again = true;
      return current;
    }
    busy = true;
    current = loop();
    return current;
  }

  async function loop(): Promise<void> {
    try {
      do {
        again = false;
        for (const s of unsendable(q)) letGo(s, 'BODY_LOST');
        for (let next = open(); next.length && !disposed; next = open()) {
          if (!deps.online()) {
            setState('offline');
            break;
          }
          setState('sending');
          emit();
          await step(next);
          emit();
          if (state === 'offline') break;
        }
        if (!q.sends.length) {
          most = INK_SYNC_CHANGES_MAX;
          setState('idle');
        } else if (!open().length) setState('failed');
        emit();
      } while (again && !disposed && state !== 'offline');
    } finally {
      // Cleared before the loop's promise settles, so a wake-up that comes after it has decided to stop is never lost (L1).
      busy = false;
    }
  }

  return {
    queue: () => q,
    state: () => state,
    add: (s, body) => {
      if (disposed) return;
      setQueue(enqueue(q, s, body, flying));
      if (q.sends.includes(s)) roomAt.set(s, room.get(s.topic) ?? 0);
      emit();
      // A note that stopped stays stopped until she asks again (or the network, the app or a note brings her back): its
      // new changes wait behind it, while other notes' changes go.
      if (!parked.has(s.topic)) void run();
    },
    pump: async (fresh = false) => {
      if (disposed) return;
      if (fresh) {
        parked.clear();
        tries = 0;
        most = INK_SYNC_CHANGES_MAX;
        if (state === 'failed' || state === 'offline') setState(q.sends.length ? 'sending' : 'idle');
        emit();
      }
      await run();
    },
    outcome: (s) =>
      new Promise((resolve) => {
        if (!q.sends.includes(s)) return resolve('taken');
        waiters.set(s, [...(waiters.get(s) ?? []), resolve]);
        if (state === 'offline' || parked.has(s.topic)) keptNow([s]);
      }),
    refused: (topic) => refused.get(topic) ?? NONE,
    full: (topic) => full.has(topic),
    stuck: (topic) => parked.has(topic),
    taken: (topic) => gone.get(topic) ?? 0,
    roomMade: (topic) => {
      room.set(topic, (room.get(topic) ?? 0) + 1);
      if (full.delete(topic)) emit();
    },
    restore: (kept) => {
      if (disposed || !kept.sends.length) return;
      const ids = new Set(q.sends.map((s) => s.id));
      // A change queued again since (its id is in both) keeps only the newer sends: the server keeps the highest step.
      const older = kept.sends.filter((s) => !ids.has(s.id));
      setQueue({ sends: [...older, ...q.sends], bodies: new Map([...[...kept.bodies].filter(([id]) => !ids.has(id)), ...q.bodies]) });
      emit();
      void run();
    },
    subscribe: (l) => {
      listeners.add(l);
      return () => void listeners.delete(l);
    },
    dispose: () => {
      disposed = true;
      listeners.clear();
      for (const s of [...waiters.keys()]) settle(s, 'kept');
    },
  };
}
