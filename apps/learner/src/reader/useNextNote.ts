import { useEffect, useState } from 'react';
import { useSession } from '../session/context';
import { nextNote, type NextNote } from './noteEnd';

/** What Today offers after this note, asked once it is finished (the plan moves on with it). Null: nothing, or not known. */
export function useNextNote(slug: string, finished: boolean): NextNote | null {
  const { client } = useSession();
  const [next, setNext] = useState<NextNote | null>(null);
  useEffect(() => {
    if (!finished) return;
    let live = true;
    // A failure leaves the way to Today, which says what is wrong and tries again.
    client.path.today().then((r) => live && setNext(nextNote(r.today, slug)), () => undefined);
    return () => {
      live = false;
    };
  }, [client, slug, finished]);
  return next;
}
