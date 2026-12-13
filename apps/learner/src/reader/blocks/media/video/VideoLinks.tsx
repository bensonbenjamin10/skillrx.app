import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { createNowPlaying, noteVideo, type NowPlaying } from './nowPlaying';
import type { PlayLink } from './videoTime';

/** A play link tapped in the text, for the video block it names (which knows its chapters). `n` makes each new. */
export interface PlayRequest {
  link: PlayLink;
  n: number;
}

/** The note's play requests: kept by the reader, so its actions (`media.playRange`) and the links in the text share one path. */
export interface VideoLinkState {
  request: PlayRequest | null;
  /** Plays the part of a video block a link names, bringing the block into view first. */
  play: (link: PlayLink) => void;
  /** Stops the video of a block and takes it away, playing or paused. */
  stop: (block: string) => void;
  /** The one video that plays in this note: every player in it claims this as it starts. */
  playing: NowPlaying;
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
  const [playing] = useState(createNowPlaying);
  const stop = useCallback((block: string) => playing.stop(noteVideo(block)), [playing]);
  return useMemo(() => ({ request, play, stop, playing }), [request, play, stop, playing]);
}

/** The note's video links (ADR-0008 §2): a play link in the text plays its range in the video block it names. */
export function VideoLinksProvider({ topic, links, children }: { topic: string; links: VideoLinkState; children: ReactNode }) {
  const value = useMemo(() => ({ topic, ...links }), [topic, links]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

/** The note's video links; outside a note (a recall card's text) there are none, and a play link draws as plain text. */
export const useVideoLinks = (): VideoLinks | null => useContext(Context);
