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
import { isStale, retriesLoad, settleBody, settleTaken, shownKey, withoutErased, type InkSettle } from './settle';

/**
 * The opening waits this long at most for the ink list (H2): cards in the first layout never push the line she
 * opens at. A list slower than this comes in under a held reading place (`hold`).
 */
export const INK_WAIT_MS = 800;

/** Her ink on the open note as loaded, and what the reader's ink views share (`InkProvider` plans it). */
export interface NoteInkSource {
  /** Her lines; null until the first answer (or for good, when it failed). */
  lines: readonly InkLine[] | null;
  stale: boolean;
  /** The blocks shown, in order, and every block id of the note on screen. */
  blocks: readonly Block[];
  every: ReadonlySet<string>;
  /**
   * One Delete or Keep it, sent once (no queue: R1-168 brings it). True once the server took it and the list has been
   * asked again (so the card's buttons stay off until the reload lands); false when it did not go through.
   */
  settle: (ids: readonly string[], how: InkSettle) => Promise<boolean>;
  /** Each block's ink origin (`InkOrigin`): the pen (R1-167) writes from it. */
  origins: Registry<InkOrigin>;
  /** Where focus may go after Delete or Keep it: a block's first ink card, or a section's heading. */
  targets: Registry<unknown>;
  /** The pen (R1-167, the apps only): `lines` then hold her saved ink and this session's strokes together. */
  pen?: PenWiring;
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
    setFailed(false);
    return client.ink.list({ slug }).then(
      (r) => {
        if (asked.current !== at) return;
        const { lines: all, skipped } = decodeInk(r.strokes, r.frames);
        if (skipped) console.warn('READER_INK_SKIPPED', skipped);
        show(all, r.liveVersion);
        setReady(true);
      },
      (e: unknown) => {
        if (asked.current !== at) return;
        const code = codeOf(e);
        console.warn('READER_INK_LOAD_FAILED', code);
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

  const settle = useCallback(
    async (ids: readonly string[], how: InkSettle): Promise<boolean> => {
      if (!ids.length) return true;
      try {
        const r = await client.ink.change({ changeId: newAttemptId() }, settleBody(slug, version, ids, how));
        if (!settleTaken(r)) {
          console.warn('READER_INK_SETTLE_DROPPED', r.dropped.map((d) => d.why).join(','));
          return false;
        }
      } catch (e) {
        console.warn('READER_INK_SETTLE_FAILED', codeOf(e));
        return false;
      }
      // An erase is off the screen at once; the list is asked again either way (a kept stroke has a new anchor).
      const was = onScreen.current;
      if (how === 'erase') show(withoutErased(was.all, ids), was.live);
      await load();
      return true;
    },
    [client, slug, version, load, show],
  );

  const [origins] = useState(() => createRegistry<InkOrigin>());
  const [targets] = useState(() => createRegistry<unknown>());
  const everyIds = useMemo(() => new Set(every.map((b) => b.id)), [every]);
  const source = useMemo<NoteInkSource>(
    () => ({ lines: lines?.all ?? null, stale: !!lines && isStale(lines.live, version), blocks, every: everyIds, settle, origins, targets }),
    [lines, version, blocks, everyIds, settle, origins, targets],
  );
  return { source, ready };
}

const OFF = { source: null, ready: true } as const;
/** With the pen off: nothing at all (no request, no state, no wait). */
const useNoteInkOff = (_slug: string, _version: number, _blocks: readonly Block[], _every: readonly Block[], _hold: () => void): { source: NoteInkSource | null; ready: boolean } => OFF;

export const useNoteInk: (slug: string, version: number, blocks: readonly Block[], every: readonly Block[], hold: () => void) => { source: NoteInkSource | null; ready: boolean } = PEN_ON ? useNoteInkOn : useNoteInkOff;
