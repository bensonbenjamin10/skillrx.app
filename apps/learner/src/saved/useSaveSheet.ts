import { ApiCallError } from '@skillrx/api-client';
import { SAVED_ITEMS_MAX, type SavedItem, type SavedListResponse } from '@skillrx/contracts';
import { useCallback, useRef, useState } from 'react';
import { useSession } from '../session/context';
import { changed, choiceKey, choicesOf, filled, rereads, saveBody, savedSection, saveFault, typedLine, type LabelChoice, type SaveFault, type SaveTarget } from './model';

const newId = (): string => {
  const c = globalThis.crypto as Crypto | undefined;
  if (c?.randomUUID) return c.randomUUID();
  const hex = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16));
  hex[12] = '4';
  hex[16] = '8';
  return `${hex.slice(0, 8).join('')}-${hex.slice(8, 12).join('')}-${hex.slice(12, 16).join('')}-${hex.slice(16, 20).join('')}-${hex.slice(20).join('')}`;
};
const codeOf = (e: unknown) => (e instanceof ApiCallError ? e.code : 'BAD_RESPONSE');
const fieldsOf = (e: unknown) => (e instanceof ApiCallError ? e.issues.map((i) => i.path) : []);

interface Open {
  target: SaveTarget;
  /** `list`: the doctor's saved items and labels, read when the sheet opened. */
  load: 'loading' | 'ready' | 'failed';
  list: SavedListResponse | null;
  label: string | null;
  line: string;
  busy: 'save' | 'remove' | null;
  fault: SaveFault | null;
  /** What the fault is of. */
  failed: 'save' | 'remove' | null;
}

/** The sheet as it is drawn. */
export interface SaveSheetView {
  target: SaveTarget;
  load: Open['load'];
  /** The section is saved already: the sheet is "Your saved section", with Remove and Save changes. */
  item: SavedItem | null;
  choices: readonly LabelChoice[];
  label: string | null;
  line: string;
  busy: Open['busy'];
  fault: SaveFault | null;
  failed: Open['failed'];
  /** The most saved items a doctor may have, for the limit's line. */
  limit: number;
}

interface Args {
  /** A section was saved (`was: 'new'`), or its label or line changed (`'changed'`). `label`: the name of the label it is under now. */
  onSaved: (item: SavedItem, label: string | null, was: 'new' | 'changed') => void;
  /** It was removed from Saved (the caller offers Undo). */
  onRemoved: (item: SavedItem, limit: number) => void;
}

/**
 * "Save this section" (boards SavedSavePhone, SavedStates; rules 2, 3, 10, 11 of the Saved states' spec): the doctor's
 * labels are read when the sheet opens, and with them whether this section is saved already. Save makes a suggested
 * label first when one is chosen, then saves; each call keeps its id, so "Try again" is a replay and never a second
 * save. A failure keeps what was chosen. The server is the authority on every limit.
 */
export function useSaveSheet({ onSaved, onRemoved }: Args) {
  const { client } = useSession();
  const [open, setOpen] = useState<Open | null>(null);
  /** The sheet this answer belongs to: an answer for a sheet since closed or opened again changes nothing. */
  const turn = useRef(0);
  /** Ids of this sheet's calls, kept for a replay: the save, and the label made for each suggested name. */
  const ids = useRef<{ save: string; labels: Map<string, string> }>({ save: '', labels: new Map() });

  const read = useCallback(() => {
    const mine = turn.current;
    setOpen((o) => (o ? { ...o, load: 'loading' } : o));
    client.saved.list().then(
      (list) =>
        setOpen((o) => {
          if (!o || turn.current !== mine) return o;
          // The first answer fills the sheet from the saved item, under whatever the doctor typed or picked while it
          // loaded; a later one (labels read again) keeps what is chosen, where it is still there.
          return { ...o, load: 'ready', list, ...filled(o, list, o.target, o.list === null, o.fault === 'labelGone') };
        }),
      () => setOpen((o) => (o && turn.current === mine ? { ...o, load: 'failed' } : o)),
    );
  }, [client]);

  const start = useCallback(
    (target: SaveTarget) => {
      turn.current += 1;
      ids.current = { save: newId(), labels: new Map() };
      setOpen({ target, load: 'loading', list: null, label: null, line: '', busy: null, fault: null, failed: null });
      read();
    },
    [read],
  );
  const close = useCallback(() => {
    turn.current += 1;
    setOpen(null);
  }, []);
  /** A tap on the chosen label lets go of it: a section may be saved with none. */
  const pick = useCallback((key: string) => setOpen((o) => (o && !o.busy && o.fault !== 'limit' ? { ...o, label: o.label === key ? null : key, fault: o.fault === 'labelGone' ? null : o.fault } : o)), []);
  const type = useCallback((text: string) => setOpen((o) => (o && !o.busy ? { ...o, line: typedLine(text) } : o)), []);

  const now = useRef(open);
  now.current = open;
  const save = useCallback(async () => {
    const o = now.current;
    if (!o || o.busy || !o.list || o.load !== 'ready') return;
    const mine = turn.current;
    const item = savedSection(o.list, o.target);
    if (item && !changed(item, o.label, o.line)) return close();
    setOpen({ ...o, busy: 'save', fault: null, failed: null });
    const suggested = o.label?.startsWith('new:') ? choicesOf(o.list.labels).find((c) => choiceKey(c) === o.label) : undefined;
    let step: 'label' | 'save' | 'change' = suggested ? 'label' : item ? 'change' : 'save';
    try {
      let labelId = suggested ? null : o.label;
      if (suggested) {
        labelId = ids.current.labels.get(suggested.name) ?? newId();
        ids.current.labels.set(suggested.name, labelId);
        await client.saved.newLabel({ id: labelId, name: suggested.name, colour: suggested.colour });
        step = item ? 'change' : 'save';
      }
      const body = saveBody(o.target, labelId, o.line);
      const { item: saved } = item ? await client.saved.change({ id: item.id }, { labelId: body.labelId, line: body.line }) : await client.saved.save({ id: ids.current.save }, body);
      const name = suggested?.name ?? o.list.labels.find((l) => l.id === saved.labelId)?.name ?? null;
      // The server has answered: it is said even if the doctor closed the sheet meanwhile (the save went through).
      if (turn.current === mine) close();
      onSaved(saved, name, item ? 'changed' : 'new');
    } catch (e) {
      if (turn.current !== mine) return;
      const fault = saveFault(codeOf(e), step, fieldsOf(e));
      // A new label's id that was refused is not sent again.
      if (suggested && fault === 'labels') ids.current.labels.delete(suggested.name);
      setOpen((s) => (s ? { ...s, busy: null, fault, failed: 'save' } : s));
      // What the sheet shows is not what the server has (a label refused or deleted, the item removed elsewhere).
      if (rereads(fault)) read();
    }
  }, [client, close, onSaved, read]);

  const remove = useCallback(() => {
    const o = now.current;
    const item = o?.list ? savedSection(o.list, o.target) : null;
    if (!o || o.busy || !item) return;
    const mine = turn.current;
    const limit = o.list?.limits.items ?? SAVED_ITEMS_MAX;
    setOpen({ ...o, busy: 'remove', fault: null, failed: null });
    client.saved.remove({ id: item.id }).then(
      () => {
        // Said even if the sheet was closed meanwhile: it was removed, and Undo is the way back.
        if (turn.current === mine) close();
        onRemoved(item, limit);
      },
      () => turn.current === mine && setOpen((s) => (s ? { ...s, busy: null, fault: 'fault', failed: 'remove' } : s)),
    );
  }, [client, close, onRemoved]);

  const view: SaveSheetView | null = open
    ? {
        target: open.target,
        load: open.load,
        item: open.list ? savedSection(open.list, open.target) : null,
        choices: open.list ? choicesOf(open.list.labels) : [],
        label: open.label,
        line: open.line,
        busy: open.busy,
        fault: open.fault,
        failed: open.failed,
        limit: open.list?.limits.items ?? SAVED_ITEMS_MAX,
      }
    : null;
  return { view, start, close, pick, type, save, remove, retry: read };
}
