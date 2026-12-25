import type { CreateSound, Sound } from './soundPort';

const MUSIC = 0.5;
const MOVE = 0.35;

interface Parts {
  createSound: CreateSound;
  music: number;
  move: number;
}

/**
 * A film's sound: our music, and a small sound as each scene comes. The film never waits for it, and says everything in
 * words on the picture. Made on the first Play, inside the doctor's tap.
 */
export function createSoundtrack(parts: Parts) {
  let on = true;
  let playing = false;
  let gone = false;
  const music: Sound = parts.createSound(parts.music, MUSIC);
  const move: Sound = parts.createSound(parts.move, MOVE);
  const loudness = () => (on ? MUSIC : 0);

  return {
    /** Play is pressed. `again`: from the first scene. */
    play(again: boolean): void {
      playing = true;
      music.setVolume(loudness());
      if (again) music.start();
      else music.resume();
    },
    pause(): void {
      playing = false;
      music.pause();
    },
    /** The last scene is over: the music goes down rather than stopping short. */
    end(): void {
      playing = false;
      let v = loudness();
      const step = v / 12;
      const down = setInterval(() => {
        if (gone || playing) return clearInterval(down);
        v = Math.max(0, v - step);
        music.setVolume(v);
        if (v > 0) return;
        clearInterval(down);
        music.pause();
      }, 70);
    },
    /** The next scene comes in. */
    scene(): void {
      if (playing && on) move.start();
    },
    set(next: boolean): void {
      on = next;
      music.setVolume(loudness());
    },
    release(): void {
      gone = true;
      playing = false;
      music.release();
      move.release();
    },
  };
}
export type Soundtrack = ReturnType<typeof createSoundtrack>;
