import { findInLibrary, LIBRARY_OWN_SUBJECT, type LibraryContents, type LibraryStates, type SearchNoteHit } from '@skillrx/contracts';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useOnline } from '../../network/useOnline';
import { useSession } from '../../session/context';
import { statesOf } from './findView';
import { readStates } from './statesRead';

/** The contents a doctor's app holds, per subject, kept for this run of the app and fetched again only when the hash moves. */
const held = new Map<string, LibraryContents>();
const heldSince = new Map<string, number>();
/** With no hash to compare (a part's Find, another book's), contents this old are read again behind the ones on show. */
const HELD_FOR = 60 * 60_000;

/** How long Find waits after the last key before it searches inside the notes (the contents answer at once). */
const NOTES_WAIT = 350;

export type NotesHits = { state: 'idle' } | { state: 'loading' } | { state: 'offline' } | { state: 'failed' } | { state: 'ready'; hits: SearchNoteHit[]; total: number; more: boolean };

/**
 * Find in the Library (rules 5 and 11): the book's contents, of the subject (or, with several, of the one book) `subject` names, kept on the device and read again only when Home's
 * `contentsHash` differs, searched on every keystroke by the server's one rule (`findInLibrary`); the doctor's states,
 * read again each time the screen comes back and each time Find opens (`active`), so a note just read says so, and
 * once for the page's mount and its first focus together (`readStates`, RCA build 4); and the first hits inside the
 * notes, from Search, a moment after the doctor stops typing.
 * `inside` off: only the contents (the subject's other books, whose notes the chosen book's search already covers).
 * Offline, the contents still answer and the notes say they need a connection (board LibStates).
 */
export function useFind(subject: string | null, hash: string | null, query: string, part: number | null, active: boolean, ready = true, inside = true) {
  const { client, doctor } = useSession();
  const online = useOnline();
  const key = `${doctor?.id ?? ''}:${subject ?? LIBRARY_OWN_SUBJECT}`;
  const [contents, setContents] = useState<LibraryContents | null>(() => held.get(key) ?? null);
  const [contentsFailed, setContentsFailed] = useState(false);
  const [states, setStates] = useState<LibraryStates | null>(null);
  const [notes, setNotes] = useState<NotesHits>({ state: 'idle' });
  const [attempt, setAttempt] = useState(0);
  const [focus, setFocus] = useState(0);
  const s = subject ?? LIBRARY_OWN_SUBJECT;
  // Another subject (or doctor): nothing of the last one's book answers while this one's loads.
  const shown = useRef(key);
  if (shown.current !== key) {
    shown.current = key;
    setContents(held.get(key) ?? null);
    setStates(null);
    setContentsFailed(false);
  }
  // The first focus is the mount, which already reads (RCA build 4: counted, it asked for the states twice at once).
  const focused = useRef(false);
  useFocusEffect(
    useCallback(() => {
      if (focused.current) setFocus((n) => n + 1);
      focused.current = true;
    }, []),
  );
  const waiting = !contents && contentsFailed;

  useEffect(() => {
    // Nothing to find until the page has a book (a subject whose notes are on the way has none).
    if (!ready) return;
    let live = true;
    const had = held.get(key);
    if (had && (hash === null ? Date.now() - (heldSince.get(key) ?? 0) < HELD_FOR : had.hash === hash)) setContents(had);
    else
      client.path
        .libraryContents({ subject: s })
        .then(({ contents: c }) => {
          if (!live || !c) return;
          held.set(key, c);
          heldSince.set(key, Date.now());
          findInLibrary(c, ''); // index the names once, before the first keystroke
          setContents(c);
          setContentsFailed(false);
        })
        .catch(() => live && !had && setContentsFailed(true));
    return () => {
      live = false;
    };
    // Contents that failed load again by themselves once the connection is back.
  }, [client, key, s, hash, attempt, waiting && online, ready]);

  // A focus that came since the last read asks afresh, never joining a read begun before the doctor left (review LOW-3).
  const readAt = useRef(focus);
  useEffect(() => {
    if (!ready) return;
    let live = true;
    const fresh = readAt.current !== focus;
    readAt.current = focus;
    readStates(key, () => client.path.libraryStates({ subject: s }).then((r) => r.states), fresh)
      .then((st) => live && setStates(st))
      .catch(() => undefined); // a note's state is a nicety in Find; its rows still list
    return () => {
      live = false;
    };
  }, [client, s, key, active, focus, attempt, ready]);

  const found = useMemo(() => (contents ? findInLibrary(contents, query, part === null ? {} : { part }) : null), [contents, query, part]);
  const words = found?.kind === 'words';

  useEffect(() => {
    const q = query.trim();
    if (!inside || !words || q.length < 2) return setNotes({ state: 'idle' });
    if (!online) return setNotes({ state: 'offline' });
    setNotes({ state: 'loading' });
    let live = true;
    const t = setTimeout(() => {
      client.search
        .search({ q, scope: 'notes' })
        .then((r) => {
          if (!live) return;
          const n = r.notes;
          setNotes(n && n.state !== 'unavailable' ? { state: 'ready', hits: n.items.slice(0, 3), total: n.items.length, more: n.next !== null } : { state: 'failed' });
        })
        .catch(() => live && setNotes({ state: online ? 'failed' : 'offline' }));
    }, NOTES_WAIT);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [client, query, words, online, inside]);

  const stateOf = useMemo(() => statesOf(states), [states]);
  return { contents, contentsFailed, retry: () => setAttempt((n) => n + 1), found, notes, stateOf, online };
}
