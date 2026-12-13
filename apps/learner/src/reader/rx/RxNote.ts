import type { Block } from '@skillrx/contracts';
import { createContext } from 'react';

/** The note Ask Rx is open in, for the parts of an answer that show its own media: its slug and the blocks this doctor is shown. */
export const RxNoteContext = createContext<{ slug: string; blocks: readonly Block[] } | null>(null);
