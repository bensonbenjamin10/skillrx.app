import type { Block } from '@skillrx/contracts';
import { createContext } from 'react';
import type { NowPlaying } from '../blocks/media/video/nowPlaying';

/**
 * The note Ask Rx is open in, for the parts of an answer that show its own media: its slug, the blocks this doctor is
 * shown, and the one video that plays in it (a card in an answer and the note's own player never play together).
 */
export const RxNoteContext = createContext<{ slug: string; blocks: readonly Block[]; playing: NowPlaying } | null>(null);
