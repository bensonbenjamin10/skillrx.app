/** What a player of the open note is doing, as the rest of the screen may say it: playing, or it could not load. */
export type PlayerState = 'playing' | 'failed';

/**
 * The one video that plays in the open note. Every player (a video block's own, a video card in Rx's answer) claims
 * it as it starts, and the one that played before is stopped: two never play at once, wherever each was started from.
 */
export interface NowPlaying {
  /** A player starts, at the tap (before its stream is ready). Whichever played before it is stopped. */
  claim(id: string, stop: () => void): void;
  /** A player is no longer playing: paused, at its part's end, or (`failed`) it could not load. It can still be stopped. */
  leave(id: string, failed?: boolean): void;
  /** Stops the player named and takes its video away, playing or paused. */
  stop(id: string): void;
  /** Stops the player that is playing now, when its name begins so. */
  halt(prefix: string): void;
  /** A player is gone from the screen. */
  forget(id: string): void;
  stateOf(id: string): PlayerState | null;
  subscribe(listener: () => void): () => void;
}

/** The name of a video block's own player. */
export const noteVideo = (block: string): string => `note:${block}`;
/** What the names of the video cards in Rx's answers begin with. */
export const CARD = 'card:';

export function createNowPlaying(): NowPlaying {
  const stops = new Map<string, () => void>();
  const failed = new Set<string>();
  const listeners = new Set<() => void>();
  let holder: string | null = null;
  const tell = () => listeners.forEach((l) => l());
  const stop = (id: string) => {
    const s = stops.get(id);
    stops.delete(id);
    if (holder === id) holder = null;
    s?.();
    tell();
  };
  return {
    claim(id, s) {
      const before = holder;
      holder = id;
      stops.set(id, s);
      failed.delete(id);
      if (before && before !== id) {
        const old = stops.get(before);
        stops.delete(before);
        old?.();
      }
      tell();
    },
    leave(id, fail = false) {
      if (holder === id) holder = null;
      if (fail) failed.add(id);
      tell();
    },
    stop,
    halt(prefix) {
      if (holder?.startsWith(prefix)) stop(holder);
    },
    forget(id) {
      stops.delete(id);
      failed.delete(id);
      if (holder === id) holder = null;
      tell();
    },
    stateOf: (id) => (holder === id ? 'playing' : failed.has(id) ? 'failed' : null),
    subscribe(l) {
      listeners.add(l);
      return () => void listeners.delete(l);
    },
  };
}
