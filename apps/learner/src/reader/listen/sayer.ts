import type { ClipSpan } from './clips';
import type { AudioPlayer, CreateAudioPlayer } from './player/port';

/** A clip may run this much past its length (a slow load) before it is given up on. */
const SLACK_MS = 4000;

/**
 * Says one short clip (a phrase, a check's stem, "B, colonoscopy?") through a second player of the same port, while the
 * note's own player waits (R1-162). One clip at a time: a new one cuts the last. `say` resolves when the clip's span has
 * played, or at once when it cannot (no URL, a failed load, a refused autoplay), so a caller never waits on it for long.
 */
export function createSayer(createPlayer: CreateAudioPlayer, url: (path: string) => Promise<string>) {
  let player: AudioPlayer | null = null;
  let done: (() => void) | null = null;
  let end = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let gen = 0;

  const finish = () => {
    if (timer !== null) clearTimeout(timer);
    timer = null;
    const d = done;
    done = null;
    if (d) {
      player?.pause();
      d();
    }
  };
  const events = {
    time: (sec: number) => void (done && sec * 1000 >= end && finish()),
    ended: finish,
    failed: finish,
    refused: finish,
    playing: () => {},
  };

  return {
    async say(clip: ClipSpan, rate: number): Promise<void> {
      finish();
      const mine = ++gen;
      let u: string;
      try {
        u = await url(clip.path);
      } catch {
        return;
      }
      if (mine !== gen) return;
      await new Promise<void>((resolve) => {
        done = resolve;
        end = clip.span[1];
        player ??= createPlayer(events);
        player.load(u, clip.span[0] / 1000, rate, true);
        timer = setTimeout(finish, (clip.span[1] - clip.span[0]) / Math.max(0.25, rate) + SLACK_MS);
      });
    },
    /** Stops a clip now (the doctor tapped Skip, stopped, or answered). */
    cut() {
      gen++;
      finish();
    },
    release() {
      this.cut();
      player?.release();
      player = null;
    },
  };
}

export type Sayer = ReturnType<typeof createSayer>;
