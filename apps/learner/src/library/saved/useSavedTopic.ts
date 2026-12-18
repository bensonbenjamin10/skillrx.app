import type { TopicRead } from '@skillrx/contracts';
import { useEffect, useState } from 'react';
import { useSession } from '../../session/context';

/** Notes read for Saved this run of the app, by slug and version: an opened item shows its words at once the next time. */
const held = new Map<string, TopicRead>();

/** The live note a saved item is from, to show the section's words or the question's options (null while it loads or failed). */
export function useSavedTopic(slug: string | null) {
  const { client } = useSession();
  const [topic, setTopic] = useState<TopicRead | null>(() => (slug ? (held.get(slug) ?? null) : null));
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!slug) return setTopic(null);
    let live = true;
    setTopic(held.get(slug) ?? null);
    setFailed(false);
    client.content.topic({ slug }).then(
      (t) => {
        held.set(slug, t);
        if (live) setTopic(t);
      },
      () => live && !held.has(slug) && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [client, slug, attempt]);
  return { topic, failed, retry: () => setAttempt((n) => n + 1) };
}
