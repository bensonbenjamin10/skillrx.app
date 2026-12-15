import type { InkChangeBody, InkChangeResponse, InkSyncBody, InkSyncResponse } from '@skillrx/contracts';
import { codeOf, failureOf, judgeAnswer, MAX_TRIES, waitMs } from './policy';
import { batchOf, EMPTY_QUEUE, enqueue, unsendable, without, wireOf, type InkQueue, type Send } from './queue';

/**
 * Where saving stands for the doctor: nothing waiting or all sent (`idle`), sending, offline with changes kept on the
 * device (`offline`), or stopped after `MAX_TRIES` failed tries online (`failed`, until Try again, the network coming
 * back, the app coming to the front or a note opening).
 */
export type SaveState = 'idle' | 'sending' | 'offline' | 'failed';

/** What became of one send, for whoever waits on it (a Delete or Keep it on a dimmed card). */
export type SendOutcome = 'taken' | 'dropped' | 'kept';

export interface SaverDeps {
  change: (id: string, body: InkChangeBody) => Promise<InkChangeResponse>;
  sync: (body: InkSyncBody) => Promise<InkSyncResponse>;
  /** Keeps the queue on the device after every change to it. */
  keep: (q: InkQueue) => void;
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
  /** Sends what waits. `fresh`: after Try again, the network back, the app to the front or a note opened, a stop is lifted. */
  pump: (fresh?: boolean) => Promise<void>;
  /** Resolves once this send is taken or refused, or, when it cannot be sent now, once it is kept on the device. */
  outcome: (s: Send) => Promise<SendOutcome>;
  /** Strokes on this note the server will not show (refused this session). */
  refused: (topic: string) => ReadonlySet<string>;
  /** The server refused a stroke on this note for its limit; lifted by `roomMade`. */
  full: (topic: string) => boolean;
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
 * The doctor's ink saver (R1-168): sends the queue in order, one call at a time. One send alone goes by its PUT; more
 * go together by the sync route (`POST /v1/learning/ink/sync`, at most 100 or the body limit a call), each answered as
 * its PUT would be. A sync refused whole (400) falls back to one PUT at a time, as the contract asks. The server holds
 * each change by its id, so a send that may have arrived is sent again unchanged (`InkService.change`: a step seen is
 * answered from what was stored). Pure of React and of the device: everything it touches comes in `deps`.
 */
export function createInkSaver(deps: SaverDeps, first: InkQueue = EMPTY_QUEUE): InkSaver {
  let q = first;
  let state: SaveState = 'idle';
  let flying: ReadonlySet<Send> = new Set();
  let tries = 0;
  let running: Promise<void> | null = null;
  let again = false;
  let singles = false;
  let disposed = false;
  const refused = new Map<string, Set<string>>();
  const full = new Set<string>();
  const waiters = new Map<Send, ((o: SendOutcome) => void)[]>();
  const listeners = new Set<() => void>();
  const emit = () => [...listeners].forEach((l) => l());

  const setQueue = (next: InkQueue) => {
    if (next === q) return;
    q = next;
    deps.keep(q);
  };
  const setState = (next: SaveState) => {
    if (next === state) return;
    state = next;
    // A send that cannot go now is kept on the device: whoever waits on it is told so.
    if (next === 'offline' || next === 'failed') for (const s of [...waiters.keys()]) settle(s, 'kept');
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

  /** One send answered: taken (with what it dropped) or refused for good. */
  function answered(s: Send, body: InkChangeBody | null, r: InkChangeResponse) {
    const j = judgeAnswer(body, r);
    refuse(s.topic, j.refused);
    if (j.full) full.add(s.topic);
    if (r.dropped.length) deps.log('READER_PEN_DROPPED', { ...j.why });
    setQueue(without(q, [s]));
    settle(s, j.taken ? 'taken' : 'dropped');
  }
  function letGo(s: Send, code: string) {
    deps.log('READER_PEN_SAVE_REFUSED', { code });
    // Its strokes are not saved: they are not drawn as if they were. A note never published takes all its sends.
    const gone = code === 'NOT_FOUND' ? q.sends.filter((w) => w.topic === s.topic && !flying.has(w)) : [];
    for (const w of [s, ...gone]) {
      refuse(w.topic, (q.bodies.get(w.id)?.add ?? []).map((a) => a.id));
      settle(w, 'dropped');
    }
    setQueue(without(q, [s, ...gone]));
  }

  async function sendHead(): Promise<void> {
    const head = q.sends[0]!;
    const many = !singles && q.sends.length > 1 ? batchOf(q) : null;
    if (many && many.sends.length > 1) {
      flying = new Set(many.sends);
      const r = await deps.sync({ changes: many.body });
      flying = new Set();
      r.results.forEach((res, i) => {
        const s = many.sends[i];
        if (!s) return;
        if (res.ok) answered(s, q.bodies.get(s.id) ?? null, res.answer);
        else letGo(s, res.error);
      });
      if (r.resumeAt !== undefined) await deps.wait((r.retryAfterSeconds ?? 60) * 1000);
      return;
    }
    const body = wireOf(q, head)!;
    flying = new Set([head]);
    const r = await deps.change(head.id, body);
    flying = new Set();
    answered(head, q.bodies.get(head.id) ?? null, r);
  }

  /** One loop at a time; asked again while it runs, it goes round once more, and whoever asked waits for it. */
  function run(): Promise<void> {
    if (running) {
      again = true;
      return running;
    }
    running = loop().finally(() => {
      running = null;
    });
    return running;
  }

  async function loop(): Promise<void> {
    {
      do {
        again = false;
        for (const s of unsendable(q)) letGo(s, 'BODY_LOST');
        while (q.sends.length && !disposed && state !== 'failed') {
          if (!deps.online()) {
            setState('offline');
            break;
          }
          setState('sending');
          emit();
          try {
            await sendHead();
            tries = 0;
          } catch (e) {
            flying = new Set();
            if (failureOf(e) === 'final') {
              if (!singles && q.sends.length > 1 && codeOf(e) === 'VALIDATION_FAILED') singles = true;
              else letGo(q.sends[0]!, codeOf(e));
            } else if (!deps.online()) {
              setState('offline');
              break;
            } else if (++tries >= MAX_TRIES) {
              deps.log('READER_PEN_SAVE_GAVE_UP', { code: codeOf(e), waiting: q.sends.length });
              setState('failed');
            } else await deps.wait(waitMs(tries, e));
          }
          emit();
        }
        if (!q.sends.length) setState('idle');
        emit();
      } while (again && !disposed && state !== 'failed' && state !== 'offline');
    }
  }

  return {
    queue: () => q,
    state: () => state,
    add: (s, body) => {
      if (disposed) return;
      setQueue(enqueue(q, s, body, flying));
      emit();
      // A stop stays until she asks again (or the network, the app or a note brings her back): no hammering.
      if (state !== 'failed') void run();
    },
    pump: async (fresh = false) => {
      if (disposed) return;
      if (fresh && state === 'failed') {
        tries = 0;
        setState(q.sends.length ? 'sending' : 'idle');
        emit();
      }
      if (fresh && state === 'offline') setState('sending');
      if (state === 'failed') return;
      await run();
    },
    outcome: (s) =>
      new Promise((resolve) => {
        if (!q.sends.includes(s)) return resolve('taken');
        if (state === 'offline' || state === 'failed') return resolve('kept');
        waiters.set(s, [...(waiters.get(s) ?? []), resolve]);
      }),
    refused: (topic) => refused.get(topic) ?? NONE,
    full: (topic) => full.has(topic),
    roomMade: (topic) => {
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
