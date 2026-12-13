import { ApiCallError } from '@skillrx/api-client';
import { SAVED_ITEMS_MAX, SAVED_LABELS_MAX, type SavedItem, type SavedLabel, type SavedLabelColour, type SavedListResponse } from '@skillrx/contracts';
import { useCallback, useRef, useState } from 'react';
import { useSession } from '../session/context';
import { changed, choicesOf, filled, nameCount, namedLabel, nameKey, nameLine, newColour, rereads, saveBody, savedSection, saveFault, saveLabel, suggestionLine, typedLine, typedName, withItem, withLabel, withoutItem, type LabelChoice, type SaveFault, type SaveTarget } from './model';
import type { SavedListStore } from './useSavedList';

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
  /** "+ New label" was tapped: the name field stands in the chips' place. `name` is kept while the sheet is open. */
  naming: boolean;
  name: string;
  busy: 'save' | 'remove' | null;
  fault: SaveFault | null;
  /** What the fault is of. */
  failed: 'save' | 'remove' | null;
}

/** The name field as it is drawn (rules 1 to 6 of the pill's Save and Highlight spec). */
export interface NamingView {
  name: string;
  /** The colour the label will get, or has. */
  colour: SavedLabelColour;
  /** The grey line under the field; `count`: "20 of 24", from 20 characters. */
  line: string;
  count: string | null;
}

/** The sheet as it is drawn. */
export interface SaveSheetView {
  target: SaveTarget;
  load: Open['load'];
  /** The section is saved already: the sheet is "Your saved section", with Remove and Save changes. */
  item: SavedItem | null;
  choices: readonly LabelChoice[];
  label: string | null;
  /** The grey line under the chips while suggestions are among them. */
  suggest: string | null;
  /** The doctor may name one more label ("+ New label" is offered); false with `labelsMax` labels. */
  canName: boolean;
  labelsMax: number;
  /** The name field is showing in the chips' place. */
  naming: NamingView | null;
  line: string;
  busy: Open['busy'];
  fault: SaveFault | null;
  failed: Open['failed'];
  /** The most saved items a doctor may have, for the limit's line. */
  limit: number;
}

interface Args {
  /** The doctor's Saved list, shared with the screen (the reader's pill reads "Saved" from it). */
  saved: SavedListStore;
  /** A section was saved (`was: 'new'`), or its label or line changed (`'changed'`). `label`: the label it is under now. */
  onSaved: (item: SavedItem, label: SavedLabel | null, was: 'new' | 'changed') => void;
  /** It was removed from Saved (the caller offers Undo). */
  onRemoved: (item: SavedItem, limit: number) => void;
}

/**
 * "Save this section" (boards SavedSavePhone, SavedStates; rules 2, 3, 10, 11 of the Saved states' spec): the doctor's
 * labels are read when the sheet opens, and with them whether this section is saved already. Save makes a label first
 * when a suggestion is chosen or a new name is typed (rules 1 to 12 of the pill's Save and Highlight spec), then
 * saves; each call keeps its id, so "Try again" is a replay and never a second save. A label once made is the
 * doctor's, whatever the save then does. A failure keeps what was chosen. The server is the authority on every limit.
 */
export function useSaveSheet({ saved, onSaved, onRemoved }: Args) {
  const { client } = useSession();
  const [open, setOpen] = useState<Open | null>(null);
  /** The sheet this answer belongs to: an answer for a sheet since closed or opened again changes nothing. */
  const turn = useRef(0);
  /** Ids of this sheet's calls, kept for a replay: the save, and the label made for each name (`nameKey`). */
  const ids = useRef<{ save: string; labels: Map<string, string> }>({ save: '', labels: new Map() });

  const read = useCallback(() => {
    const mine = turn.current;
    setOpen((o) => (o ? { ...o, load: 'loading' } : o));
    saved.read().then(
      (list) =>
        setOpen((o) => {
          if (!o || turn.current !== mine) return o;
          // The first answer fills the sheet from the saved item, under whatever the doctor typed or picked while it
          // loaded; a later one (labels read again) keeps what is chosen, where it is still there.
          // Four labels now (one made on another device): there is no naming a fifth.
          return { ...o, load: 'ready', list, ...filled(o, list, o.target, o.list === null, o.fault === 'labelGone'), naming: o.naming && list.labels.length < list.limits.labels };
        }),
      () => setOpen((o) => (o && turn.current === mine ? { ...o, load: 'failed' } : o)),
    );
  }, [saved]);

  const start = useCallback(
    (target: SaveTarget) => {
      turn.current += 1;
      ids.current = { save: newId(), labels: new Map() };
      setOpen({ target, load: 'loading', list: null, label: null, line: '', naming: false, name: '', busy: null, fault: null, failed: null });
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
  /** "+ New label": the name field takes the chips' place. "Back to labels" brings them back as they were; the name is kept. */
  const name = useCallback((on: boolean) => setOpen((o) => (o && !o.busy && o.fault !== 'limit' && o.list && (!on || o.list.labels.length < o.list.limits.labels) ? { ...o, naming: on } : o)), []);
  const typeName = useCallback((text: string) => setOpen((o) => (o && !o.busy ? { ...o, name: typedName(text) } : o)), []);

  const now = useRef(open);
  now.current = open;
  const save = useCallback(async () => {
    const o = now.current;
    if (!o || o.busy || !o.list || o.load !== 'ready') return;
    const mine = turn.current;
    const item = savedSection(o.list, o.target);
    const under = saveLabel(o, o.list.labels, o.list.limits.labels);
    if (item && !under.make && !changed(item, under.id, o.line)) return close();
    setOpen({ ...o, busy: 'save', fault: null, failed: null });
    let step: 'label' | 'save' | 'change' = under.make ? 'label' : item ? 'change' : 'save';
    let labels = o.list.labels;
    try {
      let labelId = under.id;
      if (under.make) {
        const key = nameKey(under.make.name);
        labelId = ids.current.labels.get(key) ?? newId();
        ids.current.labels.set(key, labelId);
        const { label } = await client.saved.newLabel({ id: labelId, ...under.make });
        // The label is the doctor's from here, whatever the save does: the field becomes their chip, chosen.
        labels = [...labels.filter((l) => l.id !== label.id), label];
        saved.patch((l) => withLabel(l, label));
        if (turn.current === mine) setOpen((s) => (s?.list ? { ...s, list: withLabel(s.list, label), label: label.id, naming: false, name: '' } : s));
        step = item ? 'change' : 'save';
      }
      const body = saveBody(o.target, labelId, o.line);
      const { item: kept } = item ? await client.saved.change({ id: item.id }, { labelId: body.labelId, line: body.line }) : await client.saved.save({ id: ids.current.save }, body);
      saved.patch((l) => withItem(l, kept));
      // The server has answered: it is said even if the doctor closed the sheet meanwhile (the save went through).
      if (turn.current === mine) close();
      onSaved(kept, labels.find((l) => l.id === kept.labelId) ?? null, item ? 'changed' : 'new');
    } catch (e) {
      const code = codeOf(e);
      // A new label's id that the server says was used is not sent again: "Try again" makes a new one.
      if (under.make && step === 'label' && code === 'CONFLICT') ids.current.labels.delete(nameKey(under.make.name));
      if (turn.current !== mine) return;
      const fault = saveFault(code, step, fieldsOf(e));
      setOpen((s) => (s ? { ...s, busy: null, fault, failed: 'save' } : s));
      // What the sheet shows is not what the server has (a label refused or deleted, the item removed elsewhere).
      if (rereads(fault)) read();
    }
  }, [client, saved, close, onSaved, read]);

  const remove = useCallback(() => {
    const o = now.current;
    const item = o?.list ? savedSection(o.list, o.target) : null;
    if (!o || o.busy || !item) return;
    const mine = turn.current;
    const limit = o.list?.limits.items ?? SAVED_ITEMS_MAX;
    setOpen({ ...o, busy: 'remove', fault: null, failed: null });
    client.saved.remove({ id: item.id }).then(
      () => {
        saved.patch((l) => withoutItem(l, item.id));
        // Said even if the sheet was closed meanwhile: it was removed, and Undo is the way back.
        if (turn.current === mine) close();
        onRemoved(item, limit);
      },
      () => turn.current === mine && setOpen((s) => (s ? { ...s, busy: null, fault: 'fault', failed: 'remove' } : s)),
    );
  }, [client, saved, close, onRemoved]);

  const labels = open?.list?.labels ?? [];
  const labelsMax = open?.list?.limits.labels ?? SAVED_LABELS_MAX;
  const choices = open?.list ? choicesOf(labels, labelsMax) : [];
  const named = open?.naming ? namedLabel(open.name, labels, labelsMax) : null;
  const view: SaveSheetView | null = open
    ? {
        target: open.target,
        load: open.load,
        item: open.list ? savedSection(open.list, open.target) : null,
        choices,
        label: open.label,
        suggest: suggestionLine(choices),
        canName: labels.length < labelsMax,
        labelsMax,
        naming: named ? { name: open.name, colour: named.kind === 'has' ? named.choice.colour : named.kind === 'new' ? named.colour : newColour(labels), line: nameLine(named), count: nameCount(open.name) } : null,
        line: open.line,
        busy: open.busy,
        fault: open.fault,
        failed: open.failed,
        limit: open.list?.limits.items ?? SAVED_ITEMS_MAX,
      }
    : null;
  return { view, start, close, pick, type, name, typeName, save, remove, retry: read };
}
