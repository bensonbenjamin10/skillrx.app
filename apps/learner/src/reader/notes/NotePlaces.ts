import { createContext, useContext } from 'react';
import type { NotePlaces } from './noteRows';

/** Where the note on screen draws the doctor's typed notes (R1-158, `placeNotes`). Null outside a note that has them. */
export const NotePlacesContext = createContext<NotePlaces | null>(null);
export const useNotePlaces = (): NotePlaces | null => useContext(NotePlacesContext);
