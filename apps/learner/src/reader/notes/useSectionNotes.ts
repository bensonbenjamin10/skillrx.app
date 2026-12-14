import { ApiCallError } from '@skillrx/api-client';
import type { SectionNote } from '@skillrx/contracts';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useWhenBackOnline } from '../../network/useOnline';
import { useSession } from '../../session/context';
import type { HighlightsStatus } from '../rx/useHighlights';
import { nextStep, placeNote, restoreBody } from './noteRows';

/** What a send came to: kept; refused at the note's limit; refused for its words (VALIDATION_FAILED); not kept (offline, or any other refusal). */
export type NoteSent = 'saved' | 'limit' | 'invalid' | 'failed';

export interface SectionNotesList {
  all: readonly SectionNote[];
  /** As the highlights' (`useHighlights`): `stale` when the note was republished while open. */
  status: HighlightsStatus;
  refresh: () => void;
  /** A new note by `id` on `section` ('' before the first heading), at the version on screen. The same id again is the same note (a resend). */
  create: (id: string, section: string, text: string) => Promise<NoteSent>;
  /** Deletes a note at once (off the list before the server answers): the note as deleted, for Undo, or null when it was not (it is back). */
  remove: (id: string) => Promise<SectionNote | null>;
  /** Undo of a delete: her words again, on the version and section she wrote them on, with the next step, back where it stood. */
  restore: (deleted: SectionNote) => Promise<boolean>;
}

const codeOf = (e: unknown): string | null => (e instanceof ApiCallError ? e.code : null);

/**
 * The doctor's typed notes on the open note (R1-158; `routes.notes`, docs/domains/learning.md "Typed notes, served"):
 * listed when the note opens, when it is loaded again (a new version), and when the network is back after a listing
 * failed. The server's list is the truth; a create or a delete changes the list on screen at once. A listing asked
 * before one of those landed is thrown away and asked again, and a note whose delete is still on its way is left out of
 * any listing, so neither can put back a note just deleted. A Remove on a note whose Undo is on its way waits for it
 * (its step is the one the Undo lands on). A 409 CONFLICT
 * (changed on another device) or a 404 (not there any more) reloads the list. Editing a note is not on the boards
 * (D-50), so nothing here edits one.
 */
export function useSectionNotes(slug: string, version: number): SectionNotesList {
  const { client } = useSession();
  const [notes, setNotes] = useState<readonly SectionNote[]>([]);
  const [failed, setFailed] = useState(false);
  const [listed, setListed] = useState<'no' | 'yes' | 'stale'>('no');
  const changes = useRef(0);
  /** The notes as last set, at once (not at the next render): a Remove reads the step an Undo has just landed on. */
  const latest = useRef<readonly SectionNote[]>([]);
  const show = useCallback((next: readonly SectionNote[]) => {
    latest.current = next;
    setNotes(next);
  }, []);
  /** Notes whose delete is on its way: left out of every listing until it lands. */
  const deleting = useRef(new Set<string>());
  /** Where a deleted note stood in the list, for its Undo; and the Undos on their way, by note. */
  const stood = useRef(new Map<string, number>());
  const undoing = useRef(new Map<string, Promise<boolean>>());
  const refresh = useCallback(() => {
    const at = changes.current;
    setFailed(false);
    client.notes.list({ slug }).then(
      (r) => {
        if (changes.current !== at) return refresh();
        setListed(r.liveVersion === version ? 'yes' : 'stale');
        show(r.notes.filter((n) => !deleting.current.has(n.id)));
      },
      () => setFailed(true),
    );
  }, [client, slug, version, show]);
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
  const put = useCallback(
    (n: SectionNote, at?: number) => {
      changes.current++;
      show(placeNote(latest.current, n, at));
    },
    [show],
  );
  const drop = useCallback(
    (id: string) => {
      changes.current++;
      show(latest.current.filter((x) => x.id !== id));
    },
    [show],
  );

  const create = useCallback(
    async (id: string, section: string, text: string): Promise<NoteSent> => {
      try {
        const r = await client.notes.put({ id }, { topic: slug, version, section, text, step: 1 });
        put(r.note);
        return 'saved';
      } catch (e) {
        behind(e);
        const code = codeOf(e);
        return code === 'NOTES_LIMIT' ? 'limit' : code === 'VALIDATION_FAILED' ? 'invalid' : 'failed';
      }
    },
    [client, slug, version, put, behind],
  );
  const remove = useCallback(
    async (id: string): Promise<SectionNote | null> => {
      await undoing.current.get(id);
      const at = latest.current.findIndex((x) => x.id === id);
      const n = latest.current[at];
      if (!n) return null;
      deleting.current.add(id);
      stood.current.set(id, at);
      drop(id);
      try {
        const r = await client.notes.put({ id }, { step: nextStep(n), deleted: true });
        // Again: a listing asked while the delete was on its way is thrown away and asked again.
        drop(id);
        return r.note;
      } catch (e) {
        put(n, at);
        behind(e);
        return null;
      } finally {
        deleting.current.delete(id);
      }
    },
    [client, drop, put, behind],
  );
  const restore = useCallback(
    (d: SectionNote): Promise<boolean> => {
      const at = stood.current.get(d.id);
      put(d, at);
      const sent = client.notes.put({ id: d.id }, restoreBody(slug, d)).then(
        (r) => {
          put(r.note, at);
          return true;
        },
        (e: unknown) => {
          drop(d.id);
          behind(e);
          return false;
        },
      );
      undoing.current.set(d.id, sent);
      void sent.then(() => undoing.current.get(d.id) === sent && undoing.current.delete(d.id));
      return sent;
    },
    [client, slug, put, drop, behind],
  );
  const status: HighlightsStatus = listed === 'stale' ? 'stale' : listed === 'yes' ? 'ready' : failed ? 'failed' : 'loading';
  return useMemo(() => ({ all: listed === 'yes' ? notes : [], status, refresh, create, remove, restore }), [listed, notes, status, refresh, create, remove, restore]);
}
