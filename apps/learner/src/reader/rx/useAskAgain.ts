import { router } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import type { Picked } from './anchor';
import { carry } from './carry';
import type { Conversation } from './conversation';
import { partText } from './domSelection';

interface Args {
  slug: string;
  ids: readonly string[];
  /** The open conversation. */
  asking: Conversation | null;
  open: (picked: Picked, draft?: string) => void;
  /** Closes Ask Rx, and what it drew on the note. */
  close: () => void;
  /** Loads the note again. */
  onReload: () => void;
}

/**
 * "Ask again on the new note": the question and its part wait while the note loads again (opened at that block), then
 * open here with the question in the composer. The whole part: the words selected before may have moved.
 */
export function useAskAgain({ slug, ids, asking, open, close, onReload }: Args): () => void {
  const reload = useCallback(() => {
    const last = asking?.turns[asking.turns.length - 1];
    if (asking && last) {
      const { block, part, cell } = asking.picked.anchor;
      carry.put({ slug, anchor: { block, part, cell }, question: last.question });
      router.setParams({ at: block });
    }
    close();
    onReload();
  }, [asking, slug, close, onReload]);
  const carried = useRef(false);
  useEffect(() => {
    if (carried.current) return;
    carried.current = true;
    const c = carry.take(slug);
    if (c && ids.includes(c.anchor.block)) open({ anchor: c.anchor, quote: partText(c.anchor) }, c.question);
  }, [slug, ids, open]);
  return reload;
}
