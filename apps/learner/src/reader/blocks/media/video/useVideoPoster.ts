import { useEffect, useState } from 'react';
import { useWhenBackOnline } from '../../../../network/useOnline';
import { useSession } from '../../../../session/context';

/** Posters already answered this session, so a note opened again (or offline) shows them at once. */
const known = new Map<string, string | null>();

/**
 * A video's poster for the note (R1-31): asked when the note shows the video, apart from playing it, so it never spends
 * a play grant. It says it knows parts (`parts=1`, R1-159). Until it is known, or when it cannot be had, the video shows on black. Asked again back online.
 */
export function useVideoPoster(topic: string, id: string): string | null {
  const { client } = useSession();
  const key = `${topic}/${id}`;
  const [poster, setPoster] = useState<string | null>(() => known.get(key) ?? null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (known.has(key) || !topic) return;
    let live = true;
    client.media.videoPoster({ topic, id }, { parts: '1' }).then(
      (r) => {
        known.set(key, r.poster);
        if (live) setPoster(r.poster);
      },
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [client, key, topic, id, attempt]);
  useWhenBackOnline(() => {
    setFailed(false);
    setAttempt((n) => n + 1);
  }, failed);
  return poster;
}
