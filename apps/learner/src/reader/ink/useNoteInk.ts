import { ApiCallError } from '@skillrx/api-client';
import type { Block } from '@skillrx/contracts';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useWhenBackOnline } from '../../network/useOnline';
import { useSession } from '../../session/context';
import { newAttemptId } from '../model';
import { decodeInk, type InkLine } from './engine';
import { PEN_ON } from './flag';
import type { PenWiring } from './pen/wiring';
import { createRegistry, type InkOrigin, type Registry } from './registry';
import { useInkSaver } from './save/useInkSaver';
import { useWaitingInk, type InkListIn } from './save/useWaitingInk';
import { isStale, retriesLoad, settleBody, shownKey, withoutErased, type InkSettle, type SettleResult } from './settle';
import { logCode } from './log';
import type { NoteToastLine } from '../NoteToast';

/**
 * The opening waits this long at most for the ink list (H2): cards in the first layout never push the line she
 * opens at. A list slower than this comes in under a held reading place (`hold`).
 */
export const INK_WAIT_MS = 800;

/** Her ink on the open note as loaded, and what the reader's ink views share (`InkProvider` plans it). */
export interface NoteInkSource {
  /** Her lines; null until the first answer (or for good, when it failed). */
  lines: readonly InkLine[] | null;
  /** The server's list has answered: `lines` may hold only what waits on the device before that. */
  loaded?: boolean;
  stale: boolean;
  /** The blocks shown, in order, and every block id of the note on screen. */
  blocks: readonly Block[];
  every: ReadonlySet<string>;
  /**
   * One Delete or Keep it, one change through the ink queue (R1-168, `save/`): in order with her pen changes, sent
   * again when it gets no answer, kept on the device offline. `done` once the server took it and the list has been
   * asked again (so the card's buttons stay off until the reload lands), or once a Delete is kept on the device (it
   * shows at once from the queue); `waiting` for a Keep it kept on the device offline (it shows once synced, when the
   * list is read again); `failed` when the server refused it or its note's saving stopped.
   */
  settle: (ids: readonly string[], how: InkSettle) => Promise<SettleResult>;
  /**
   * One erase through the same queue, with its Undo (R1-177, a margin note's Delete where there is no pen to make it:
   * the web). `undo` sends the same change again, undone, at its next step, and reads the list again once taken.
   */
  erase?: (ids: readonly string[]) => { done: Promise<SettleResult>; undo: () => Promise<SettleResult> };
  /** The reader's line over the foot of the note (a margin note's "Margin note deleted" with Undo, R1-177). */
  say?: (line: NoteToastLine | null) => void;
  /** Each block's ink origin (`InkOrigin`): the pen (R1-167) writes from it. */
  origins: Registry<InkOrigin>;
  /** Each block's row (R1-174, `MarginInk`): the block's view in the column, where its margin notes are measured from. */
  rows: Registry<InkOrigin>;
  /** Where focus may go after Delete or Keep it: a block's first ink card, or a section's heading. */
  targets: Registry<unknown>;
  /** The pen (R1-167, the apps only): its strokes join `lines` where the ink is planned (`usePenLines`). */
  pen?: PenWiring;
  /** Ids of the changes the open note's pen sent (R1-168): drawn by its store, so never from the queue's waiting ink. */
  penSent: Set<string>;
  /** Her highlights that a change waiting on the device hides (an offline lasso Delete): not drawn or listed (review M6). */
  hidden: ReadonlySet<string>;
  /** "Show my ink" is off (R1-170): the note draws none of her ink; My marks still lists it. */
  off?: boolean;
  /** Turns "Show my ink" on or off, her reading place held through it. */
  show?: (on: boolean) => void;
  /** Whether a block is on screen or near it now (R1-175): a re-measured ink layer there is drawn first. */
  near?: (block: string) => boolean;
}

const codeOf = (e: unknown): string => (e instanceof ApiCallError ? e.code : 'UNKNOWN');

/**
 * Loads her ink once when the note opens (one call for the whole note, never per block). Ink is extra: a failed load
 * shows the note without it, logs a typed code (`READER_INK_LOAD_FAILED`) and is asked again when the network is
 * back; a note that is not live (404) is not asked again. A stroke that cannot be read is left out
 * (`READER_INK_SKIPPED`, a count). `ready`: the list has answered (or failed), or `INK_WAIT_MS` has passed: the
 * opening cover waits for it. `hold` is called just before the ink on screen changes, to keep her reading place, and
 * only then: an empty or unchanged answer does not hold (N4), so it never ends the saved place's restore.
 */
function useNoteInkOn(slug: string, version: number, blocks: readonly Block[], every: readonly Block[], hold: () => void): { source: NoteInkSource; ready: boolean } {
  const { client } = useSession();
  const [lines, setLines] = useState<{ all: readonly InkLine[]; live: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  /** Lists that came in, each with when it was asked: the waiting ink taken before that lets go (`useWaitingInk`). */
  const [loaded, setLoaded] = useState<InkListIn>({ n: 0, askedAt: 0 });
  const saver = useInkSaver();
  const saverNow = useRef(saver);
  saverNow.current = saver;
  const holding = useRef(hold);
  holding.current = hold;
  const versionNow = useRef(version);
  versionNow.current = version;
  /** `shownKey` of the ink on screen: `show` holds her place only when the next list differs from it. */
  const onScreen = useRef<{ key: string; all: readonly InkLine[]; live: number }>({ key: '', all: [], live: version });
  const show = useCallback((all: readonly InkLine[], live: number) => {
    const key = shownKey(all, isStale(live, versionNow.current));
    if (key !== onScreen.current.key) holding.current();
    onScreen.current = { key, all, live };
    setLines({ all, live });
  }, []);
  /** Moves on with each load: an older answer that lands late is thrown away. */
  const asked = useRef(0);
  const load = useCallback((): Promise<void> => {
    const at = ++asked.current;
    const askedAt = saverNow.current?.taken(slug) ?? 0;
    setFailed(false);
    return client.ink.list({ slug }).then(
      (r) => {
        if (asked.current !== at) return;
        const { lines: all, skipped } = decodeInk(r.strokes, r.frames);
        if (skipped) logCode('READER_INK_SKIPPED', skipped);
        show(all, r.liveVersion);
        setLoaded((l) => ({ n: l.n + 1, askedAt }));
        setReady(true);
      },
      (e: unknown) => {
        if (asked.current !== at) return;
        const code = codeOf(e);
        logCode('READER_INK_LOAD_FAILED', code);
        if (retriesLoad(code)) setFailed(true);
        setReady(true);
      },
    );
  }, [client, slug, show]);
  useEffect(() => void load(), [load]);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), INK_WAIT_MS);
    return () => clearTimeout(t);
  }, []);
  useWhenBackOnline(load, failed);
  const reload = useCallback(() => void load(), [load]);
  const waiting = useWaitingInk(saver, slug, version, every, loaded, reload);
  const { forget } = waiting;

  /** Sends one Delete or Keep it as change `id` and follows it to its result (`settle`). */
  const sendSettle = useCallback(
    async (id: string, ids: readonly string[], how: InkSettle): Promise<SettleResult> => {
      if (!ids.length) return 'done';
      if (!saver) return 'failed';
      const send = { id, topic: slug, step: 1, applied: true };
      saver.add(send, settleBody(slug, version, ids, how));
      if (how === 'erase') saver.roomMade(slug);
      const o = await saver.outcome(send);
      if (o === 'dropped') {
        logCode('READER_INK_SETTLE_DROPPED');
        return 'failed';
      }
      // Kept on the device: a Delete shows at once from the queue; a Keep it waits to sync (offline), or its note stopped.
      if (o === 'kept') return how === 'erase' ? 'done' : saver.stuck(slug) ? 'failed' : 'waiting';
      // An erase is off the screen at once; the list is asked again either way (a kept stroke has a new anchor).
      const was = onScreen.current;
      if (how === 'erase') show(withoutErased(was.all, ids), was.live);
      await load();
      return 'done';
    },
    [saver, slug, version, load, show],
  );
  const settle = useCallback((ids: readonly string[], how: InkSettle) => sendSettle(newAttemptId(), ids, how), [sendSettle]);
  const erase = useCallback(
    (ids: readonly string[]) => {
      const id = newAttemptId();
      // What the Delete takes off the screen: drawn again at once by an Undo kept on the device (review M1).
      const gone = onScreen.current.all.filter((l) => ids.includes(l.id));
      const done = sendSettle(id, ids, 'erase');
      const undo = async (): Promise<SettleResult> => {
        if (!saver || !ids.length) return 'failed';
        // The Delete never went through (review L1): the note is still there, so there is nothing to undo.
        if ((await done) === 'failed') return 'done';
        const send = { id, topic: slug, step: 2, applied: false };
        saver.add(send);
        const o = await saver.outcome(send);
        if (o === 'dropped') {
          logCode('READER_INK_UNDO_DROPPED');
          return 'failed';
        }
        // Taken: the list is read again with the strokes back. Kept on the device (offline): drawn again at once, from
        // what was held hidden and, if the Delete had already been taken, from what it took off the screen (M1).
        if (o === 'taken') await load();
        else {
          forget(ids);
          const was = onScreen.current;
          const back = gone.filter((l) => !was.all.some((x) => x.id === l.id));
          if (back.length) show([...was.all, ...back], was.live);
        }
        return 'done';
      };
      return { done, undo };
    },
    [sendSettle, saver, slug, load, forget, show],
  );

  const [origins] = useState(() => createRegistry<InkOrigin>());
  const [targets] = useState(() => createRegistry<unknown>());
  const [rows] = useState(() => createRegistry<InkOrigin>());
  const everyIds = useMemo(() => new Set(every.map((b) => b.id)), [every]);
  const { merge, pen: penSent, hidden } = waiting;
  const source = useMemo<NoteInkSource>(
    () => ({ lines: merge(lines?.all ?? null), loaded: !!lines, stale: !!lines && isStale(lines.live, version), blocks, every: everyIds, settle, erase, origins, rows, targets, penSent, hidden }),
    [lines, merge, version, blocks, everyIds, settle, erase, origins, rows, targets, penSent, hidden],
  );
  return { source, ready };
}

const OFF = { source: null, ready: true } as const;
/** With the pen off: nothing at all (no request, no state, no wait). */
const useNoteInkOff = (_slug: string, _version: number, _blocks: readonly Block[], _every: readonly Block[], _hold: () => void): { source: NoteInkSource | null; ready: boolean } => OFF;

export const useNoteInk: (slug: string, version: number, blocks: readonly Block[], every: readonly Block[], hold: () => void) => { source: NoteInkSource | null; ready: boolean } = PEN_ON ? useNoteInkOn : useNoteInkOff;
