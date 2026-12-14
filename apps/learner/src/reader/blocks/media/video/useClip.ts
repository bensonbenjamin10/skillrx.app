import type { VideoPart } from '@skillrx/contracts';
import { useCallback, useState } from 'react';
import { atPartEnd, outsidePart, ownTime, resumeAt } from './videoPart';

/** Where she was in each part this session, in its own time, for "Resume 1:20" (kept while the app runs). */
const positions = new Map<string, number>();

export interface ClipState {
  /** The part has played to its end: the end card takes the player's place. */
  ended: boolean;
  /** A YouTube part's player is outside the part (she scrubbed away). */
  outside: boolean;
  /** Where to offer to resume, in the part's own time, or null. */
  resume: number | null;
  onTime: (playerSec: number) => void;
  onEnd: () => void;
  /** A new play, or the end card closed: no end card and no outside row. */
  reset: () => void;
}

/**
 * The part a video block plays (R1-159): what its player reports, read in the part's own time. A whole video (`part`
 * null) is never asked, so it keeps its behaviour.
 */
export function useClip(id: string, part: VideoPart | null | undefined, durationSec: number, youtube: boolean): ClipState {
  const [ended, setEnded] = useState(false);
  const [outside, setOutside] = useState(false);
  const onTime = useCallback(
    (sec: number) => {
      // A YouTube embed's first word can be 0:00, before it has moved to the part: that is not her scrubbing away.
      if (!part || (youtube && sec < 0.5 && part.from > 1)) return;
      const away = youtube && outsidePart(part, sec);
      setOutside(away);
      if (away) return;
      const own = Math.min(durationSec, Math.max(0, ownTime(part, youtube, sec)));
      positions.set(id, own);
      if (atPartEnd(durationSec, own)) {
        positions.delete(id);
        setEnded(true);
      }
    },
    [id, part, durationSec, youtube],
  );
  const onEnd = useCallback(() => {
    if (!part) return;
    positions.delete(id);
    setOutside(false);
    setEnded(true);
  }, [id, part]);
  const reset = useCallback(() => {
    setEnded(false);
    setOutside(false);
  }, []);
  return { ended, outside, resume: part ? resumeAt(durationSec, positions.get(id)) : null, onTime, onEnd, reset };
}
