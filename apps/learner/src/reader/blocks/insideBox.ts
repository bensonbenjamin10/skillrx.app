import { createContext } from 'react';

/** True for what is drawn inside another box (a quick check in a case's step): it keeps to the box and never runs past the words. */
export const InsideBox = createContext(false);
