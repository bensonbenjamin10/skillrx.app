import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { PlayLink } from './videoTime';

/** A play link tapped in the text, for the video block it names (which knows its chapters). `n` makes each new. */
export interface PlayRequest {
  link: PlayLink;
  n: number;
}

interface VideoLinks {
  /** The topic the note is, for the play grant (the server plays only a video a live note pins). */
  topic: string;
  /** The latest request, for the video block it names. */
  request: PlayRequest | null;
  /** Plays the part of a video block a link names, bringing the block into view first. */
  play: (link: PlayLink) => void;
}

const Context = createContext<VideoLinks | null>(null);

/** The note's video links (ADR-0008 §2): a play link in the text plays its range in the video block it names. */
export function VideoLinksProvider({ topic, scrollTo, children }: { topic: string; scrollTo: (block: string) => void; children: ReactNode }) {
  const [request, setRequest] = useState<PlayRequest | null>(null);
  const play = useCallback(
    (link: PlayLink) => {
      scrollTo(link.block);
      setRequest((r) => ({ link, n: (r?.n ?? 0) + 1 }));
    },
    [scrollTo],
  );
  const value = useMemo(() => ({ topic, request, play }), [topic, request, play]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

/** The note's video links; outside a note (a recall card's text) there are none, and a play link draws as plain text. */
export const useVideoLinks = (): VideoLinks | null => useContext(Context);
