import { ApiCallError } from '@skillrx/api-client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { decodeInk, type InkLine } from '../reader/ink/engine';
import { logCode } from '../reader/ink/log';
import { useSession } from '../session/context';
import { cardInk, type CardInk } from './cardInk';

/**
 * Her ink on the block a recall card came from (R1-173, with the pen on): the note's ink list (`GET …/ink`, the reader's
 * own read; never metered), read once per topic while recall is open. Ink is extra: a failed read shows the card
 * without it (`RECALL_INK_LOAD_FAILED`) and is asked again for the next card of that topic. Null: no slug or block,
 * still loading, or nothing written there.
 */
export function useCardInk(slug: string | null, block: string | null): CardInk | null {
  const { client } = useSession();
  const lists = useRef(new Map<string, Promise<readonly InkLine[] | null>>());
  const [got, setGot] = useState<{ slug: string; lines: readonly InkLine[] } | null>(null);
  useEffect(() => {
    if (!slug) return;
    let live = true;
    if (!lists.current.has(slug))
      lists.current.set(
        slug,
        client.ink.list({ slug }).then(
          (r) => decodeInk(r.strokes, r.frames).lines,
          (e: unknown) => {
            logCode('RECALL_INK_LOAD_FAILED', e instanceof ApiCallError ? e.code : 'UNKNOWN');
            return null;
          },
        ),
      );
    void lists.current.get(slug)!.then((lines) => {
      if (!lines) lists.current.delete(slug);
      if (live) setGot({ slug, lines: lines ?? [] });
    });
    return () => {
      live = false;
    };
  }, [client, slug]);
  return useMemo(() => (got && got.slug === slug ? cardInk(got.lines, block) : null), [got, slug, block]);
}
