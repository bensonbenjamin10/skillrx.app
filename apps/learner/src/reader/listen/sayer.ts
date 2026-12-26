import type { ClipSpan } from './clips';
import type { AudioPlayer, CreateAudioPlayer } from './player/port';

/** A clip may run this much past its length (a slow load) before it is given up on. */
const SLACK_MS = 4000;

/**
 * Says one short clip (a phrase, a check's stem, "B, colonoscopy?") through a second player of the same port, while the
 * note's own player waits (R1-162). One clip at a time: a new one cuts the last. `say` resolves when the clip's span has
 * played, or at once when it cannot (no URL, a failed load, a refused autoplay), so a caller never waits on it for long.
 * `prime` is called inside the doctor's tap (Listen, Try again) so Safari lets it play later (review M3); `speaking`
 * says whether Rx's voice is on now, for the bar's "Listening" and its pause (UX U4).
 */
export function createSayer(createPlayer: CreateAudioPlayer, url: (path: string) => Promise<string>) {
  let player: AudioPlayer | null = null;
  let done: (() => void) | null = null;
  let end = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let gen = 0;
  let speaking = false;
  let away = false;
  const listeners = new Set<() => void>();
  const talk = (on: boolean) => {
    if (speaking === on) return;
    speaking = on;
    for (const l of listeners) l();
  };

  const finish = () => {
    if (timer !== null) clearTimeout(timer);
    timer = null;
    const d = done;
    done = null;
    talk(false);
    if (d) {
      player?.pause();
      d();
    }
  };
  const events = {
    time: (sec: number) => void (speaking && sec * 1000 >= end && finish()),
    ended: () => void (speaking && finish()),
    failed: () => void (speaking && finish()),
    refused: () => void (speaking && finish()),
    playing: () => {},
  };

  return {
    async say(clip: ClipSpan, rate: number): Promise<void> {
      finish();
      if (away) return;
      const mine = ++gen;
      // `done` stands from the start, so a cut before the URL is here lets the caller go on at once, not later.
      const over = new Promise<void>((resolve) => void (done = resolve));
      void url(clip.path).then((u) => {
        if (mine !== gen) return;
        talk(true);
        end = clip.span[1];
        player ??= createPlayer(events);
        player.load(u, clip.span[0] / 1000, rate, true);
        timer = setTimeout(finish, (clip.span[1] - clip.span[0]) / Math.max(0.25, rate) + SLACK_MS);
      }, () => mine === gen && finish());
      await over;
    },
    /** Inside the doctor's tap: makes the player, so the platform lets it play a clip later (iOS Safari; review M3). */
    prime() {
      player ??= createPlayer(events);
      player.prime();
    },
    speaking: () => speaking,
    subscribe(l: () => void) {
      listeners.add(l);
      return () => void listeners.delete(l);
    },
    /** Stops a clip now (the doctor tapped Skip, stopped, or answered). */
    cut() {
      gen++;
      finish();
    },
    /** The app went out of sight (`true`: the clip stops, and none starts) or is back (R1-325). */
    setAway(on: boolean) {
      away = on;
      if (on) this.cut();
    },
    release() {
      this.cut();
      player?.release();
      player = null;
    },
  };
}

export type Sayer = ReturnType<typeof createSayer>;
