import { createContext, useCallback, useContext, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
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
  /** Plays the part of a video block a link names (the block brings its player into view as it takes the request). */
  play: (link: PlayLink) => void;
  /** Brings a video block's player (`height` tall, at the block's top) into view, when it is not already (review U1). */
  reveal: (block: string, height: number) => void;
  /** Stops the video of a block and takes it away, playing or paused. */
  stop: (block: string) => void;
  /** The one video that plays in this note: every player in it claims this as it starts. */
  playing: NowPlaying;
  /** The play link whose range a part is playing now (R1-159): it reads "Playing 0:12–0:40". */
  active: ActiveLink | null;
  setActive: Dispatch<SetStateAction<ActiveLink | null>>;
}

/** A play link that is playing, and the range its chip says. */
export interface ActiveLink {
  link: PlayLink;
  label: string;
}

interface VideoLinks extends VideoLinkState {
  /** The topic the note is, for the play grant (the server plays only a video a live note pins). */
  topic: string;
}

const Context = createContext<VideoLinks | null>(null);

export function useVideoLinkState(reveal: (block: string, height: number) => void): VideoLinkState {
  const [request, setRequest] = useState<PlayRequest | null>(null);
  const play = useCallback((link: PlayLink) => setRequest((r) => ({ link, n: (r?.n ?? 0) + 1 })), []);
  const [playing] = useState(createNowPlaying);
  const stop = useCallback((block: string) => playing.stop(noteVideo(block)), [playing]);
  const [active, setActive] = useState<ActiveLink | null>(null);
  return useMemo(() => ({ request, play, reveal, stop, playing, active, setActive }), [request, play, reveal, stop, playing, active]);
}

/** The note's video links (ADR-0008 §2): a play link in the text plays its range in the video block it names. */
export function VideoLinksProvider({ topic, links, children }: { topic: string; links: VideoLinkState; children: ReactNode }) {
  const value = useMemo(() => ({ topic, ...links }), [topic, links]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

/** The note's video links; outside a note (a recall card's text) there are none, and a play link draws as plain text. */
export const useVideoLinks = (): VideoLinks | null => useContext(Context);
