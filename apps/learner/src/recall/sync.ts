import type { SkillRxClient } from '@skillrx/api-client';
import type { RecallToday } from '@skillrx/contracts';
import { deviceStore } from '../session/deviceStore';
import { forgetOnSignOut } from '../session/signedOut';
import { ratingQueue, type RatingOutcome, type RatingQueue } from './ratingQueue';
import { parseKept, serializeKept, type KeptRating } from './ratings';

const store = deviceStore('skillrx.recall.v1');

type Listener = (k: KeptRating, o: RatingOutcome) => void;

interface Line {
  doctorId: string;
  queue: RatingQueue;
  listeners: Set<Listener>;
  counters: Set<(n: number) => void>;
  /** The ratings kept on the device are read once, then merged in. */
  loaded: Promise<void>;
}

let line: Line | null = null;

/**
 * The signed-in doctor's line of recall ratings (`ratingQueue`), one for the app so the recall screen, Today's Start
 * and a return online all send through it in order. Kept on the device for that doctor (web localStorage, phone and
 * tablet the keychain store), deleted on sign-out.
 */
export function ratingsFor(client: SkillRxClient, doctorId: string): Line {
  if (line?.doctorId === doctorId) return line;
  const listeners = new Set<Listener>();
  const counters = new Set<(n: number) => void>();
  const queue = ratingQueue({
    post: (k) => client.recall.answer({ ...k, channel: 'app' }),
    save: (items) =>
      void store.queued(() => store.write(items.length ? serializeKept(doctorId, items) : null)).catch(() => undefined),
    settled: (k, o) => listeners.forEach((l) => l(k, o)),
    changed: (n) => counters.forEach((c) => c(n)),
  });
  const loaded = store
    .queued(() => store.read())
    .then((raw) => queue.merge(parseKept(raw, doctorId)))
    .catch(() => undefined);
  line = { doctorId, queue, listeners, counters, loaded };
  return line;
}

forgetOnSignOut(() => {
  // The old line stops: a rating in flight that answers after sign-out writes nothing back for the next doctor to see.
  line?.queue.dispose();
  line = null;
  prefetched = null;
});

/** Sends the ratings waiting on the device, then reads today's recall (so a card rated offline is not asked again). */
async function openToday(client: SkillRxClient, doctorId: string): Promise<RecallToday> {
  const l = ratingsFor(client, doctorId);
  await l.loaded;
  await l.queue.pump();
  return client.recall.today();
}

let prefetched: { doctorId: string; at: number; p: Promise<RecallToday> } | null = null;
const FRESH_MS = 60_000;

/**
 * Today's Start loads the session before it moves to the recall screen (canon 05 item 6: the next screen opens with
 * its data), and hands the result over here. The screen takes it once; anything older than a minute is read again.
 */
export function prefetchRecall(client: SkillRxClient, doctorId: string): Promise<RecallToday> {
  const p = openToday(client, doctorId);
  prefetched = { doctorId, at: Date.now(), p };
  p.catch(() => undefined);
  return p;
}

/** The session Today loaded for this doctor (once), else a fresh read. */
export function openRecall(client: SkillRxClient, doctorId: string): Promise<RecallToday> {
  const f = prefetched;
  prefetched = null;
  if (f && f.doctorId === doctorId && Date.now() - f.at < FRESH_MS) return f.p;
  return openToday(client, doctorId);
}
