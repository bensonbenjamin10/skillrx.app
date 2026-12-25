import { useEffect, useRef, useState } from 'react';
import { useSession } from '../../session/context';
import { useTabLoad } from '../../states/useTabLoad';
import { articleKey } from '../keys';

/**
 * An open update: its words, the doctor's bookmark on it, and taking back their own question. `onList`: the list beside
 * it (a wide window) is out of date, because this one was saved, or is no longer there.
 */
export function useOpenUpdate(slug: string, onList?: () => void) {
  const { client } = useSession();
  const { load, retry, reload, stale } = useTabLoad(articleKey(slug), (c) => c.updates.open({ slug }));
  const article = load.state === 'ready' ? load.data : null;
  // What the doctor just chose, until the server's answer says the same.
  const [chosen, setChosen] = useState<{ slug: string; saved: boolean } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => setChosen(null), [article]);
  const list = useRef(onList);
  list.current = onList;
  const gone = load.state === 'failed' && load.failure.kind === 'notFound';
  useEffect(() => {
    if (gone) list.current?.();
  }, [gone, slug]);
  // Opening it told the server that this doctor has read the corrected one: the list beside it drops its mark.
  const corrected = article?.corrections[0]?.at;
  useEffect(() => {
    if (corrected) list.current?.();
  }, [corrected, slug]);
  const saved = chosen?.slug === slug ? chosen.saved : (article?.saved ?? false);
  const save = () => {
    const next = !saved;
    setChosen({ slug, saved: next });
    client.updates
      .save({ slug }, { saved: next })
      .then(() => {
        setToast(next ? 'Saved. Find it under Saved in See all.' : 'Removed from Saved.');
        reload();
        list.current?.();
      })
      .catch(() => {
        setChosen({ slug, saved: !next });
        setToast('That was not saved. Check your connection and try again.');
        // It may be that this update was taken back: then the page says so.
        reload();
      });
  };
  const takeBack = (id: string) => {
    client.updates
      .takeBack({ id })
      .then(() => {
        setToast('Your question is taken back.');
        reload();
      })
      .catch(() => setToast('That did not go through. Try again.'));
  };
  return { load, article, retry, reload, stale, saved, save, takeBack, toast, setToast };
}
export type OpenUpdate = ReturnType<typeof useOpenUpdate>;
