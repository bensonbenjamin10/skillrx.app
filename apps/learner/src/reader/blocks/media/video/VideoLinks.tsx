import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { PlayLink } from './videoTime';

/**
 * A play link tapped in the text, for the video block it names (which knows its chapters). `n` makes each new.
 * `stop`: the video of that block stops instead (Rx's range, when Rx is done showing it).
 */
export interface PlayRequest {
  link: PlayLink;
  n: number;
  stop?: boolean;
}

/** The note's play requests: kept by the reader, so its actions (`media.playRange`) and the links in the text share one path. */
export interface VideoLinkState {
  request: PlayRequest | null;
  /** Plays the part of a video block a link names, bringing the block into view first. */
  play: (link: PlayLink) => void;
  /** Stops the video of a block, if it is playing. */
  stop: (block: string) => void;
}

interface VideoLinks extends VideoLinkState {
  /** The topic the note is, for the play grant (the server plays only a video a live note pins). */
  topic: string;
}

const Context = createContext<VideoLinks | null>(null);

export function useVideoLinkState(scrollTo: (block: string) => void): VideoLinkState {
  const [request, setRequest] = useState<PlayRequest | null>(null);
  const play = useCallback(
    (link: PlayLink) => {
      scrollTo(link.block);
      setRequest((r) => ({ link, n: (r?.n ?? 0) + 1 }));
    },
    [scrollTo],
  );
  const stop = useCallback((block: string) => setRequest((r) => ({ link: { block }, n: (r?.n ?? 0) + 1, stop: true })), []);
  return useMemo(() => ({ request, play, stop }), [request, play, stop]);
}

/** The note's video links (ADR-0008 §2): a play link in the text plays its range in the video block it names. */
export function VideoLinksProvider({ topic, links, children }: { topic: string; links: VideoLinkState; children: ReactNode }) {
  const value = useMemo(() => ({ topic, ...links }), [topic, links]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

/** The note's video links; outside a note (a recall card's text) there are none, and a play link draws as plain text. */
export const useVideoLinks = (): VideoLinks | null => useContext(Context);
