import { ApiCallError } from '@skillrx/api-client';
import type { SectionNote } from '@skillrx/contracts';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useWhenBackOnline } from '../../network/useOnline';
import { useSession } from '../../session/context';
import { newAttemptId } from '../model';
import type { HighlightsStatus } from '../rx/useHighlights';
import { nextStep } from './noteRows';

/** What a send came to: kept; refused at the note's limit; not kept (offline, or any other refusal). */
export type NoteSent = 'saved' | 'limit' | 'failed';

export interface SectionNotesList {
  all: readonly SectionNote[];
  /** As the highlights' (`useHighlights`): `stale` when the note was republished while open. */
  status: HighlightsStatus;
  refresh: () => void;
  /** A new note on `section` ('' before the first heading), at the version on screen. */
  create: (section: string, text: string) => Promise<NoteSent>;
  /** Deletes a note at once (off the list before the server answers): the note as deleted, for Undo, or null when it was not (it is back). */
  remove: (id: string) => Promise<SectionNote | null>;
  /** Undo of a delete: her words again, with the next step. */
  restore: (deleted: SectionNote) => Promise<boolean>;
}

const codeOf = (e: unknown): string | null => (e instanceof ApiCallError ? e.code : null);

/**
 * The doctor's typed notes on the open note (R1-158; `routes.notes`, docs/domains/learning.md "Typed notes, served"):
 * listed when the note opens, when it is loaded again (a new version), and when the network is back after a listing
 * failed. The server's list is the truth; a create or a delete changes the list on screen at once. A listing asked
 * before one of those landed is thrown away and asked again, so it cannot put back a note just deleted. A 409 CONFLICT
 * (changed on another device) or a 404 (not there any more) reloads the list. Editing a note is not on the boards
 * (D-50), so nothing here edits one.
 */
export function useSectionNotes(slug: string, version: number): SectionNotesList {
  const { client } = useSession();
  const [notes, setNotes] = useState<readonly SectionNote[]>([]);
  const [failed, setFailed] = useState(false);
  const [listed, setListed] = useState<'no' | 'yes' | 'stale'>('no');
  const changes = useRef(0);
  const refresh = useCallback(() => {
    const at = changes.current;
    setFailed(false);
    client.notes.list({ slug }).then(
      (r) => {
        if (changes.current !== at) return refresh();
        setListed(r.liveVersion === version ? 'yes' : 'stale');
        setNotes(r.notes);
      },
      () => setFailed(true),
    );
  }, [client, slug, version]);
  useEffect(refresh, [refresh]);
  useWhenBackOnline(refresh, failed);
  /** A refusal that means the list on screen is behind the server's. */
  const behind = useCallback(
    (e: unknown) => {
      const code = codeOf(e);
      if (code === 'CONFLICT' || code === 'NOT_FOUND') refresh();
    },
    [refresh],
  );
  const put = useCallback((n: SectionNote) => {
    changes.current++;
    setNotes((all) => [...all.filter((x) => x.id !== n.id), n]);
  }, []);
  const drop = useCallback((id: string) => {
    changes.current++;
    setNotes((all) => all.filter((x) => x.id !== id));
  }, []);

  const create = useCallback(
    async (section: string, text: string): Promise<NoteSent> => {
      try {
        const r = await client.notes.put({ id: newAttemptId() }, { topic: slug, version, section, text, step: 1 });
        put(r.note);
        return 'saved';
      } catch (e) {
        behind(e);
        return codeOf(e) === 'NOTES_LIMIT' ? 'limit' : 'failed';
      }
    },
    [client, slug, version, put, behind],
  );
  const remove = useCallback(
    async (id: string): Promise<SectionNote | null> => {
      const n = notes.find((x) => x.id === id);
      if (!n) return null;
      drop(id);
      try {
        const r = await client.notes.put({ id }, { step: nextStep(n), deleted: true });
        return r.note;
      } catch (e) {
        put(n);
        behind(e);
        return null;
      }
    },
    [client, notes, drop, put, behind],
  );
  const restore = useCallback(
    async (d: SectionNote): Promise<boolean> => {
      put(d);
      try {
        const r = await client.notes.put({ id: d.id }, { topic: slug, version, section: d.section, text: d.text, step: nextStep(d) });
        put(r.note);
        return true;
      } catch (e) {
        drop(d.id);
        behind(e);
        return false;
      }
    },
    [client, slug, version, put, drop, behind],
  );
  const status: HighlightsStatus = listed === 'stale' ? 'stale' : listed === 'yes' ? 'ready' : failed ? 'failed' : 'loading';
  return useMemo(() => ({ all: listed === 'yes' ? notes : [], status, refresh, create, remove, restore }), [listed, notes, status, refresh, create, remove, restore]);
}
