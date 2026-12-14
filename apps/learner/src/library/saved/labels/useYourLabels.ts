import type { SavedLabel, SavedLabelColour } from '@skillrx/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { newColour, sameName, typedName } from '../../../saved/model';
import type { SavedListStore } from '../../../saved/useSavedList';
import { useSession } from '../../../session/context';
import type { SavedToast } from '../useSavedRemove';
import { codeOf, labelFault, replaceLabel, track } from './labelWrites';

/** A name saves this long after the last key (board SavedLabelsPhone: "Names save as you type"). */
const SAVE_AFTER = 600;

const newId = (): string => {
  const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  if (c?.randomUUID) return c.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const r = Math.floor(Math.random() * 16);
    return (ch === 'x' ? r : (r % 4) + 8).toString(16);
  });
};

export const deletedText = (name: string): string => `${name} deleted. Nothing was lost.`;

/** A row on screen: a saved label, or the new one (`fresh`) until the server has made it. */
export interface LabelRow {
  id: string;
  colour: SavedLabelColour;
  fresh: boolean;
  label: SavedLabel | null;
}

/**
 * Your labels (board SavedLabelsPhone). Each label has one writer: what she types is held (`names`) until the server
 * has that very name, so the field never steps back and a failed write keeps her words; one write per label at a
 * time, the newest name sent when it settles (the domain's "one rename at a time per label"); a name saves after a
 * pause, when the field is left, and when the screen goes. A new label is made with its first name and keeps its
 * place. Recolour at once; delete with no question and an Undo. Rows keep their place while they change (review H1).
 */
export function useYourLabels(store: SavedListStore) {
  const { client } = useSession();
  const labels = store.list?.labels ?? [];
  const max = store.list?.limits.labels ?? 4;
  const [names, setNames] = useState<Record<string, string>>({});
  const [fresh, setFresh] = useState<{ id: string; colour: SavedLabelColour } | null>(null);
  const [toast, setToast] = useState<SavedToast | null>(null);
  const [fault, setFault] = useState<string | null>(null);
  const live = useRef({ names, labels, fresh, max });
  live.current = { names, labels, fresh, max };
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const busy = useRef(new Set<string>());
  const again = useRef(new Set<string>());

  const setName = (id: string, text: string | undefined) => {
    const next = { ...live.current.names };
    if (text === undefined) delete next[id];
    else next[id] = text;
    live.current.names = next;
    setNames(next);
  };

  const send = useCallback(
    (id: string) => {
      const t = timers.current.get(id);
      if (t) clearTimeout(t);
      timers.current.delete(id);
      if (busy.current.has(id)) return void again.current.add(id);
      const { names: typed, labels: now, fresh: draft, max: most } = live.current;
      const name = (typed[id] ?? '').trim();
      if (!name) return;
      const label = now.find((l) => l.id === id) ?? null;
      if (label && name === label.name) return setName(id, undefined);
      if (now.some((l) => l.id !== id && sameName(l.name, name))) return setFault(`You already have a label called ${name}.`);
      const isNew = !label && draft?.id === id;
      if (!label && !isNew) return;
      busy.current.add(id);
      setFault(null);
      const call = isNew ? client.saved.newLabel({ id, name, colour: draft!.colour }) : client.saved.changeLabel({ id }, { name });
      void track(call).then(
        ({ label: got }) => {
          busy.current.delete(id);
          if (isNew) setFresh((f) => (f?.id === id ? null : f));
          store.patch((l) => replaceLabel(l, got));
          if (again.current.delete(id)) return send(id);
          if ((live.current.names[id] ?? '').trim() === got.name) setName(id, undefined);
        },
        (e: unknown) => {
          busy.current.delete(id);
          again.current.delete(id);
          setFault(labelFault(codeOf(e), most));
        },
      );
    },
    [client, store],
  );

  // Leaving the screen sends what is still waiting for its pause (review H2): nothing typed is lost to Back.
  const sendRef = useRef(send);
  sendRef.current = send;
  useEffect(
    () => () => {
      for (const id of [...timers.current.keys()]) sendRef.current(id);
    },
    [],
  );

  const type = (id: string, text: string) => {
    setName(id, typedName(text));
    const t = timers.current.get(id);
    if (t) clearTimeout(t);
    timers.current.set(id, setTimeout(() => send(id), SAVE_AFTER));
  };

  /** The field is left: its name is sent now; an empty field goes back to the saved name, and an unnamed new row goes. */
  const leave = (id: string) => {
    if ((live.current.names[id] ?? '').trim()) return send(id);
    const t = timers.current.get(id);
    if (t) clearTimeout(t);
    timers.current.delete(id);
    setName(id, undefined);
    if (live.current.fresh?.id === id && !busy.current.has(id)) setFresh(null);
  };

  const recolour = (id: string, colour: SavedLabelColour) => {
    if (fresh?.id === id && !labels.some((l) => l.id === id)) return setFresh({ ...fresh, colour });
    setFault(null);
    void track(client.saved.changeLabel({ id }, { colour })).then(
      ({ label }) => store.patch((l) => replaceLabel(l, label)),
      (e: unknown) => setFault(labelFault(codeOf(e), max)),
    );
  };

  const add = () => setFresh({ id: newId(), colour: newColour(labels) });

  const restore = (label: SavedLabel) => {
    setToast(null);
    void track(client.saved.restoreLabel({ id: label.id })).then(
      ({ label: back }) => store.patch((l) => replaceLabel(l, back)),
      (e: unknown) => {
        const code = codeOf(e);
        const final = code === 'NOT_FOUND' || code === 'LABEL_LIMIT';
        setToast({ text: final ? labelFault(code, max) : 'Couldn’t bring it back. Try again.', action: final ? undefined : { label: 'Undo', onPress: () => restore(label) } });
      },
    );
  };

  const remove = (label: SavedLabel) => {
    setFault(null);
    const t = timers.current.get(label.id);
    if (t) clearTimeout(t);
    timers.current.delete(label.id);
    setName(label.id, undefined);
    void track(client.saved.deleteLabel({ id: label.id })).then(
      () => {
        // Its items keep their label id: an Undo gives them their label back as they were.
        store.patch((l) => ({ ...l, labels: l.labels.filter((x) => x.id !== label.id) }));
        setToast({ text: deletedText(label.name), action: { label: 'Undo', onPress: () => restore(label) } });
      },
      (e: unknown) => setFault(labelFault(codeOf(e), max)),
    );
  };

  // One list of rows, so a new label keeps its row (and its field the focus) when the server has made it.
  const rows: LabelRow[] = [...labels.map((l) => ({ id: l.id, colour: l.colour, fresh: false, label: l })), ...(fresh && !labels.some((l) => l.id === fresh.id) ? [{ id: fresh.id, colour: fresh.colour, fresh: true, label: null }] : [])];
  const nameOf = (r: LabelRow): string => names[r.id] ?? r.label?.name ?? '';
  return { rows, max, left: max - rows.length, nameOf, type, leave, recolour, add, remove, toast, setToast, fault };
}
