import { useCallback, useRef, useState } from 'react';
import { useSession } from '../session/context';
import { keepLoad, lastLoad, timesForgotten } from '../states/lastLoad';
import { KEPT_BOOKS } from './book/useBook';
import { type KeptBooks, namesFor, slugOf } from './place';
import { type Meanwhile, useMeanwhileSubject } from './useMeanwhileSubject';

const KEY = 'library:book';

/**
 * Where in the Library the doctor is: the subject (`useMeanwhileSubject`) and, in a subject with several books, the open
 * one (`slugOf`: `named` is the one in the page's address). `at` is what the server is asked for. `books` are the names
 * last seen, so they stay while another book loads or when it does not load.
 */
export function useLibraryPlace(named: string | null) {
  const who = useSession().doctor?.id;
  const [subject, chooseSubject] = useMeanwhileSubject();
  const [opened, setOpened] = useState<string | null>(null);
  const [, again] = useState(0);
  const since = useRef(timesForgotten());
  const stale = since.current !== timesForgotten();
  const slug = slugOf({ named, stale, chosen: lastLoad<string | null>(KEY, who), opened });
  const setBook = useCallback(
    (next: string | null) => {
      keepLoad(KEY, who, next);
      setOpened(null);
      again((n) => n + 1);
    },
    [who],
  );
  /** Another subject: the book chosen and the names were the last one's. */
  const setSubject = useCallback(
    (next: Meanwhile | null) => {
      setBook(null);
      keepLoad(KEPT_BOOKS, who, null);
      chooseSubject(next);
    },
    [who, setBook, chooseSubject],
  );
  /** The address no longer names the old goal's book. */
  const freshen = useCallback(() => {
    since.current = timesForgotten();
    setOpened(null);
  }, []);
  const kept = lastLoad<KeptBooks | null>(KEPT_BOOKS, who);
  return { subject, setSubject, slug, setBook, setOpened, stale, freshen, at: slug ?? subject?.id ?? null, kept, books: namesFor(kept, slug, subject?.id ?? null) };
}
