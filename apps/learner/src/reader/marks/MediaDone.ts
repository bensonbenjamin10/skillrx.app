import { createContext, useContext } from 'react';

/**
 * A video or lesson in the note was played to its end (R1-165; design pass W1: "an item played to its end leaves the
 * list by itself"): a video or a part of one reached its own end, or a lesson's last step was done. The reader marks it
 * watched in Watch later (`POST …/watch-later/:blockId/watched`). Null outside a note that has My marks.
 */
export type MediaDone = (block: string) => void;
export const MediaDoneContext = createContext<MediaDone | null>(null);
export const useMediaDone = (): MediaDone | null => useContext(MediaDoneContext);
