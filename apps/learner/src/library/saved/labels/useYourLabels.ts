import type { SavedLabel, SavedLabelColour } from '@skillrx/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { newColour, typedName, withLabel } from '../../../saved/model';
import { useSession } from '../../../session/context';
import type { SavedListStore } from '../../../saved/useSavedList';
import type { SavedToast } from '../useSavedRemove';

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

export const LABEL_FAULT = 'Couldn’t save that. Check the connection and try again.';
export const deletedText = (name: string): string => `${name} deleted. Nothing was lost.`;

/** A label being edited: a saved one, or a new one not made yet (`fresh`) until its name has a letter. */
export interface LabelDraft {
  id: string;
  name: string;
  colour: SavedLabelColour;
  fresh: boolean;
}

/**
 * Your labels (board SavedLabelsPhone): rename as you type (saved after a pause, and when the field is left), recolour
 * at once, "+ New label" makes a row that becomes a label with its first letter, delete with no question and an Undo
 * ("Confusing deleted. Nothing was lost."). Every write goes through the Saved list's store, so Library › Saved shows it.
 */
export function useYourLabels(store: SavedListStore) {
  const { client } = useSession();
  const labels = store.list?.labels ?? [];
  const [names, setNames] = useState<Record<string, string>>({});
  const [fresh, setFresh] = useState<LabelDraft | null>(null);
  const [toast, setToast] = useState<SavedToast | null>(null);
  const [fault, setFault] = useState<string | null>(null);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const making = useRef(false);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const done = useCallback((label: SavedLabel) => store.patch((l) => withLabel(l, label)), [store]);
  const failed = useCallback(() => setFault(LABEL_FAULT), []);

  const saveName = useCallback(
    (label: SavedLabel, typed: string) => {
      const name = typed.trim();
      if (!name || name === label.name) return;
      setFault(null);
      client.saved.changeLabel({ id: label.id }, { name }).then(({ label: l }) => done(l), failed);
    },
    [client, done, failed],
  );

  const make = useCallback(
    (draft: LabelDraft, typed: string) => {
      const name = typed.trim();
      if (!name || making.current) return;
      making.current = true;
      setFault(null);
      client.saved.newLabel({ id: draft.id, name, colour: draft.colour }).then(
        ({ label }) => {
          making.current = false;
          setFresh(null);
          done(label);
        },
        () => {
          making.current = false;
          failed();
        },
      );
    },
    [client, done, failed],
  );

  /** What the field shows: the typed name while it is being edited, else the saved one. */
  const nameOf = (l: SavedLabel): string => names[l.id] ?? l.name;

  const type = (id: string, text: string) => {
    const typed = typedName(text);
    if (fresh && fresh.id === id) {
      setFresh({ ...fresh, name: typed });
      return;
    }
    setNames((n) => ({ ...n, [id]: typed }));
    const label = labels.find((l) => l.id === id);
    const old = timers.current.get(id);
    if (old) clearTimeout(old);
    if (label) timers.current.set(id, setTimeout(() => saveName(label, typed), SAVE_AFTER));
  };

  /** The field is left: a name saves now; an empty one goes back to the saved name; a new row with no name goes. */
  const leave = (id: string) => {
    if (fresh && fresh.id === id) {
      if (fresh.name.trim()) make(fresh, fresh.name);
      else setFresh(null);
      return;
    }
    const old = timers.current.get(id);
    if (old) clearTimeout(old);
    const label = labels.find((l) => l.id === id);
    const typed = names[id];
    if (label && typed !== undefined) saveName(label, typed);
    setNames(({ [id]: _, ...rest }) => rest);
  };

  const recolour = (id: string, colour: SavedLabelColour) => {
    if (fresh && fresh.id === id) return setFresh({ ...fresh, colour });
    setFault(null);
    client.saved.changeLabel({ id }, { colour }).then(({ label }) => done(label), failed);
  };

  const add = () => setFresh({ id: newId(), name: '', colour: newColour(labels), fresh: true });

  const restore = (label: SavedLabel) => {
    setToast(null);
    client.saved.restoreLabel({ id: label.id }).then(
      ({ label: back }) => done(back),
      () => setToast({ text: 'Couldn’t bring it back. Try again.', action: { label: 'Undo', onPress: () => restore(label) } }),
    );
  };

  const remove = (label: SavedLabel) => {
    setFault(null);
    client.saved.deleteLabel({ id: label.id }).then(() => {
      store.patch((l) => ({ ...l, labels: l.labels.filter((x) => x.id !== label.id), items: l.items.map((i) => (i.labelId === label.id ? { ...i, labelId: null } : i)) }));
      setToast({ text: deletedText(label.name), action: { label: 'Undo', onPress: () => restore(label) } });
    }, failed);
  };

  return { labels, fresh, nameOf, type, leave, recolour, add, remove, toast, setToast, fault };
}
