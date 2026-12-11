import type { RecallCard, TopicRead } from '@skillrx/contracts';
import { useEffect, useRef, useState } from 'react';
import { useSession } from '../session/context';
import { sourceOf, type SourceView } from './source';

/** What the source block shows: still loading, the block, or none (the note no longer has it, or it could not be read). */
export type CardSource = { state: 'loading' } | { state: 'ready'; view: SourceView } | { state: 'none' };

/**
 * The block of the note the card on screen came from, for the tablet's split (board "Recall, tablet"): read from the
 * live note (`GET /v1/topics/:slug`, the reader's own read, never metered), once per topic while recall is open. Off (`enabled` false)
 * nothing is read.
 */
export function useCardSource(card: RecallCard | null, enabled: boolean): CardSource {
  const { client } = useSession();
  const notes = useRef(new Map<string, Promise<TopicRead | null>>());
  const [shown, setShown] = useState<{ key: string; source: CardSource } | null>(null);
  const key = card ? `${card.topicSlug}:${card.source.kind}:${card.source.id}` : '';
  useEffect(() => {
    if (!enabled || !card) return;
    let live = true;
    const slug = card.topicSlug;
    if (!notes.current.has(slug)) notes.current.set(slug, client.content.topic({ slug }).catch(() => null));
    void notes.current.get(slug)!.then((t) => {
      const view = t ? sourceOf(t, card) : null;
      // A note that failed to load is read again for the next card.
      if (!t) notes.current.delete(slug);
      if (live) setShown({ key, source: view ? { state: 'ready', view } : { state: 'none' } });
    });
    return () => {
      live = false;
    };
  }, [client, card, enabled, key]);
  return shown && shown.key === key ? shown.source : { state: 'loading' };
}
