import { ApiCallError } from '@skillrx/api-client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { decodeInk, type InkLine } from '../reader/ink/engine';
import { logCode } from '../reader/ink/log';
import { useSession } from '../session/context';
import { inkAtReveal, inkNow, inkReads, type KeptInk, type ShownInk } from './inkReads';
import type { CardSource } from './source';

/**
 * Her ink on the block a recall card came from (R1-173, with the pen on), used by the recall screen itself so the reads
 * outlive each card (review M3): the note's ink list (`GET …/ink`, the reader's own read; never metered), once per topic
 * while recall is open, asked as the card shows (not when it is turned). Ink is extra: a failed read shows the card
 * without it (`RECALL_INK_LOAD_FAILED`) and is asked again for the next card of that topic. What shows is decided at the
 * reveal (`inkAtReveal`), so the card never grows after its answer is shown. Null: off (`slug` null), not revealed,
 * not known at the reveal, or nothing written there.
 */
export function useCardInk(slug: string | null, source: CardSource, key: string, revealed: boolean): ShownInk | null {
  const { client } = useSession();
  const reads = useMemo(
    () =>
      inkReads((s) =>
        client.ink.list({ slug: s }).then(
          (r) => decodeInk(r.strokes, r.frames).lines,
          (e: unknown) => {
            logCode('RECALL_INK_LOAD_FAILED', e instanceof ApiCallError ? e.code : 'UNKNOWN');
            return null;
          },
        ),
      ),
    [client],
  );
  const [got, setGot] = useState<{ slug: string; lines: readonly InkLine[] } | null>(null);
  useEffect(() => {
    if (!slug) return;
    let live = true;
    void reads.read(slug).then((lines) => {
      if (live) setGot({ slug, lines: lines ?? [] });
    });
    return () => {
      live = false;
    };
  }, [reads, slug]);
  const now = inkNow(got && got.slug === slug ? got.lines : null, source);
  const kept = useRef<KeptInk | null>(null);
  kept.current = slug ? inkAtReveal(kept.current, key, revealed, now) : null;
  return kept.current?.shown ?? null;
}
