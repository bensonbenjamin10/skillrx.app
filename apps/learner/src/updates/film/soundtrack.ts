import type { FilmVoice } from '@skillrx/contracts';
import type { AudioEvents, AudioPlayer } from '../../reader/listen/player/port';
import type { CreateSound, Sound } from './soundPort';

/** The music stands well under the words, a little higher where there are none. */
const UNDER_VOICE = 0.22;
const ALONE = 0.5;
const MOVE = 0.35;
/** The voice may wander this far from the picture before it is put back. */
const DRIFT_SECS = 0.5;

export interface Switches {
  music: boolean;
  voice: boolean;
}

interface Parts {
  createSound: CreateSound;
  createPlayer: (events: AudioEvents) => AudioPlayer;
  music: number;
  move: number;
  /** The recording's address with the doctor's pass; `fresh`: the last one was refused. */
  url: (path: string, fresh: boolean) => Promise<string>;
  /** Whether Rx can be heard: false when the recording could not be played, and the film goes on with its words alone. */
  heard: (on: boolean) => void;
}

/**
 * A film's sound: our music, a small sound as each scene comes, and Rx's recording. The picture keeps the time and the
 * voice follows it. Whatever cannot be played is left out: the film never waits for its sound, and its words are on the
 * picture. Made on the first Play, inside the doctor's tap.
 */
export function createSoundtrack(voice: FilmVoice | null, parts: Parts, clock: () => number) {
  let on: Switches = { music: true, voice: true };
  let playing = false;
  let loaded: 'no' | 'loading' | 'yes' = 'no';
  let tries = 0;
  /** The recording failed twice, or the platform would not start it: until the next Play it is as if there were none. */
  let mute = false;
  let gone = false;
  const music: Sound = parts.createSound(parts.music, ALONE);
  const move: Sound = parts.createSound(parts.move, MOVE);
  const player = voice
    ? parts.createPlayer({
        time: (t) => {
          if (playing && speaks() && Math.abs(t - clock()) > DRIFT_SECS && clock() < voice.totalMs / 1000 - DRIFT_SECS) player?.seek(clock());
        },
        ended: () => undefined,
        failed: () => {
          loaded = 'no';
          if (tries < 2) load(true);
          else lose();
        },
        refused: () => lose(),
        playing: () => undefined,
      })
    : null;
  const speaks = () => on.voice && loaded === 'yes';
  const loudness = () => (on.music ? (voice && on.voice && !mute ? UNDER_VOICE : ALONE) : 0);
  const level = () => music.setVolume(loudness());
  const hear = (can: boolean) => {
    if (gone) return;
    mute = !can;
    level();
    parts.heard(can);
  };
  const lose = () => hear(false);

  function load(fresh = false): void {
    if (gone || !voice || !player || loaded !== 'no') return;
    loaded = 'loading';
    tries++;
    parts.url(`/media/spoken/${voice.key}.mp3`, fresh).then(
      (url) => {
        if (gone) return;
        loaded = 'yes';
        player.load(url, clock(), 1, playing && on.voice);
      },
      () => {
        loaded = 'no';
        if (tries < 2) load(true);
        else lose();
      },
    );
  }
  const speak = () => {
    if (!player || !voice) return;
    if (loaded === 'no') return load();
    if (loaded !== 'yes' || clock() >= voice.totalMs / 1000) return;
    player.seek(clock());
    player.play();
  };

  return {
    /** Play is pressed. `again`: from the first scene. */
    play(again: boolean): void {
      playing = true;
      tries = 0;
      if (loaded === 'no') player?.prime();
      hear(voice !== null);
      if (again) music.start();
      else music.resume();
      if (on.voice) speak();
    },
    pause(): void {
      playing = false;
      music.pause();
      player?.pause();
    },
    /** The last scene is over: the music goes down rather than stopping short. */
    end(): void {
      playing = false;
      player?.pause();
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
      if (playing && on.music) move.start();
    },
    set(next: Switches): void {
      on = next;
      level();
      if (!on.voice) player?.pause();
      else if (playing) speak();
    },
    release(): void {
      gone = true;
      playing = false;
      music.release();
      move.release();
      player?.release();
    },
  };
}
export type Soundtrack = ReturnType<typeof createSoundtrack>;
