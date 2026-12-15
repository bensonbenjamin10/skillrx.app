import { ApiCallError } from '@skillrx/api-client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useWhenBackOnline } from '../../network/useOnline';
import { useSession } from '../../session/context';
import { newAttemptId } from '../model';
import { decodeInk, type InkLine } from './engine';
import { PEN_ON } from './flag';

/** What a dimmed stroke's buttons send: "Delete" erases it, "Keep it" keeps it where the section is now. */
export type InkSettle = 'erase' | 'keep';

/** The doctor's ink on the open note, for its blocks (`InkContext`). */
export interface NoteInk {
  /** Her lines by block. */
  byBlock: ReadonlyMap<string, readonly InkLine[]>;
  /**
   * The list was judged against another version than the one on screen (the note was republished while it was open):
   * every line is shown in a card, never over the older words, and dimmed ink has no buttons until the note reopens.
   */
  stale: boolean;
  /** One change, sent once (no queue: R1-168 brings it). False when it did not go through; the ink stays as it was. */
  settle: (ids: readonly string[], how: InkSettle) => Promise<boolean>;
}

export const InkContext = createContext<NoteInk | null>(null);
export const useInk = (): NoteInk | null => useContext(InkContext);

const codeOf = (e: unknown): string => (e instanceof ApiCallError ? e.code : 'UNKNOWN');

/**
 * Loads her ink once when the note opens (one call for the whole note, never per block), behind `PEN_ON`. Ink is
 * extra: a failed load shows the note without it, logs a typed code (`READER_INK_LOAD_FAILED`) and is asked again
 * when the network is back; a note that is not live (404) is not asked again. A stroke that cannot be read is left
 * out (`READER_INK_SKIPPED`, a count). Null while off, and until the first answer.
 */
export function useNoteInk(slug: string, version: number): NoteInk | null {
  const { client } = useSession();
  const [lines, setLines] = useState<{ all: readonly InkLine[]; live: number } | null>(null);
  const [failed, setFailed] = useState(false);
  /** Moves on with each load: an older answer that lands late is thrown away. */
  const asked = useRef(0);
  const load = useCallback(() => {
    if (!PEN_ON) return;
    const at = ++asked.current;
    setFailed(false);
    client.ink.list({ slug }).then(
      (r) => {
        if (asked.current !== at) return;
        const { lines: all, skipped } = decodeInk(r.strokes, r.frames);
        if (skipped) console.warn('READER_INK_SKIPPED', skipped);
        setLines({ all, live: r.liveVersion });
      },
      (e: unknown) => {
        if (asked.current !== at) return;
        const code = codeOf(e);
        console.warn('READER_INK_LOAD_FAILED', code);
        if (code !== 'NOT_FOUND') setFailed(true);
      },
    );
  }, [client, slug]);
  useEffect(load, [load]);
  useWhenBackOnline(load, failed);

  const settle = useCallback(
    async (ids: readonly string[], how: InkSettle): Promise<boolean> => {
      if (!ids.length) return true;
      try {
        await client.ink.change({ changeId: newAttemptId() }, { topic: slug, version, step: 1, ...(how === 'erase' ? { erase: [...ids] } : { keep: [...ids] }) });
        // An erase is off the screen at once; the list is asked again either way (a kept stroke has a new anchor).
        if (how === 'erase') setLines((l) => l && { ...l, all: l.all.filter((x) => !ids.includes(x.id)) });
        load();
        return true;
      } catch (e) {
        console.warn('READER_INK_SETTLE_FAILED', codeOf(e));
        return false;
      }
    },
    [client, slug, version, load],
  );

  return useMemo(() => {
    if (!lines?.all.length) return null;
    const byBlock = new Map<string, InkLine[]>();
    for (const l of lines.all) byBlock.set(l.block, [...(byBlock.get(l.block) ?? []), l]);
    return { byBlock, stale: lines.live !== version, settle };
  }, [lines, version, settle]);
}
