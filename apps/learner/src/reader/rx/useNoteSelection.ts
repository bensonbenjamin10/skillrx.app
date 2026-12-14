import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { useReaderTheme } from '../theme';
import { blockCopy, clearSelection, readSelection, tintSelection, watchSelection } from './domSelection';
import { createSelectionStore, type SelectionStore } from './selectionStore';

const WEB = Platform.OS === 'web';

/** The doctor's selection in the open note, and what lets go of it. */
export interface NoteSelection {
  store: SelectionStore;
  /** The note scrolled or its view changed size: the web's selection has moved and is read again. */
  reread: () => void;
  /** The selection is let go, in the store and in the browser (Esc, or one of the pill's actions took it). */
  letGo: () => void;
}

/**
 * The selection in the note. On the web the browser's selection is the selection, tinted in the theme's own colour,
 * and a note's text is not copied (D-45: licensed text). In the apps a long press on a part sets the store (`RxSelect`).
 */
export function useNoteSelection(): NoteSelection {
  const t = useReaderTheme();
  const [store] = useState(createSelectionStore);
  useEffect(() => {
    if (!WEB) return;
    const unwatch = watchSelection(() => store.set(readSelection()));
    const allow = blockCopy();
    return () => {
      unwatch();
      allow();
    };
  }, [store]);
  useEffect(() => (WEB ? tintSelection(t.selection) : undefined), [t.selection]);
  const reread = useCallback(() => {
    if (WEB && store.get()) store.set(readSelection());
  }, [store]);
  const letGo = useCallback(() => {
    if (!store.get()) return;
    store.set(null);
    clearSelection();
  }, [store]);
  return { store, reread, letGo };
}
