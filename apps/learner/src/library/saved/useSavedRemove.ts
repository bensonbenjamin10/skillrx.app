import { ApiCallError } from '@skillrx/api-client';
import type { SavedItem } from '@skillrx/contracts';
import { useCallback, useState } from 'react';
import { SAVE_COPY, undoFault, withoutItem } from '../../saved/model';
import { withRestored } from './labels/labelWrites';
import type { SavedListStore } from '../../saved/useSavedList';
import { useSession } from '../../session/context';

export interface SavedToast {
  text: string;
  action?: { label: string; onPress: () => void };
}

/**
 * Remove with Undo in Library › Saved (rule 3 of the Saved states' spec and its words added after approval): no
 * confirm; the row leaves, "Removed from Saved." offers Undo for about 6 seconds; only the item removed last can come
 * back; an Undo that cannot be done says why, and one with no answer keeps its Undo.
 */
export function useSavedRemove(store: SavedListStore, onGone: (item: SavedItem) => void, onBack?: (item: SavedItem) => void) {
  const { client } = useSession();
  const [toast, setToast] = useState<SavedToast | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const [fault, setFault] = useState<string | null>(null);

  const restore = useCallback(
    (item: SavedItem, limit: number) => {
      setToast(null);
      client.saved.restore({ id: item.id }).then(
        // Back in its own place (rule 3), and on two columns the pane shows what came back (review M6).
        ({ item: back }) => {
          store.patch((l) => withRestored(l, back));
          onBack?.(back);
        },
        (e: unknown) => {
          const { text, again } = undoFault(e instanceof ApiCallError ? e.code : 'BAD_RESPONSE', limit);
          setToast({ text, action: again ? { label: 'Undo', onPress: () => restore(item, limit) } : undefined });
        },
      );
    },
    [client, store, onBack],
  );

  /** "Removed from Saved." with Undo for an item removed elsewhere (the save sheet's Remove, review M1). */
  const offer = useCallback((item: SavedItem, limit: number) => setToast({ text: SAVE_COPY.removed, action: { label: 'Undo', onPress: () => restore(item, limit) } }), [restore]);

  const remove = useCallback(
    (item: SavedItem) => {
      setRemoving(item.id);
      setFault(null);
      const limit = store.list?.limits.items ?? 300;
      client.saved.remove({ id: item.id }).then(
        () => {
          setRemoving(null);
          onGone(item);
          store.patch((l) => withoutItem(l, item.id));
          setToast({ text: SAVE_COPY.removed, action: { label: 'Undo', onPress: () => restore(item, limit) } });
        },
        () => {
          setRemoving(null);
          setFault(SAVE_COPY.notRemoved);
        },
      );
    },
    [client, store, onGone, restore],
  );

  return { toast, setToast, offer, removing, fault, clearFault: () => setFault(null), remove };
}
