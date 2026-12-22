import type { Block, LibraryNoteRow, TopicRead } from '@skillrx/contracts';
import { useEffect, useState } from 'react';
import { useSession } from '../../session/context';
import { visibleBlocks } from '../../reader/model';

interface Held {
  blocks: Block[];
  trust: TopicRead['trust'];
  place: string | null;
}

/** Notes opened beside the list this run of the app, by doctor and slug: shown at once the next time, then read again. */
const held = new Map<string, Held>();

/**
 * The note open beside the Library's list: its blocks at her depth and where she stopped. Read again when her place in it
 * moves (`minutesLeft`, `state`). Reading it here sends no reading time. `off`: held at the daily limit, so not asked for.
 */
export function useOpenNote(note: LibraryNoteRow | null, off: boolean): { note: Held | null; failed: boolean; retry: () => void } {
  const { client, doctor } = useSession();
  const slug = note && !off ? note.slug : null;
  const key = `${doctor?.id ?? ''}:${slug}`;
  const [loaded, setLoaded] = useState<{ key: string; note: Held } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const place = `${note?.state}:${note?.minutesLeft}`;
  useEffect(() => {
    if (!slug) return;
    let live = true;
    setFailed(null);
    Promise.all([
      client.content.topic({ slug }),
      client.learning.topicState({ slug }),
      client.path.getProfile().then((r) => r.profile?.segment ?? null).catch(() => null),
    ]).then(
      ([topic, state, segment]) => {
        const next: Held = { blocks: visibleBlocks(topic, segment), trust: topic.trust, place: state.position?.blockId ?? null };
        held.set(key, next);
        if (live) setLoaded({ key, note: next });
      },
      () => live && !held.has(key) && setFailed(key),
    );
    return () => {
      live = false;
    };
  }, [client, slug, key, place, attempt]);
  return { note: slug ? (loaded?.key === key ? loaded.note : (held.get(key) ?? null)) : null, failed: failed === key, retry: () => setAttempt((n) => n + 1) };
}
