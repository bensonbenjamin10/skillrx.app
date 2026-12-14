/**
 * The audio player Listen plays through: a port the app owns (CLAUDE.md §3 rule 2), so the sound library is one file
 * per platform. `audioPlayer.ts` is the web's (an `HTMLAudioElement`); `audioPlayer.native.ts` is the phone's and
 * tablet's (expo-video's player, already in the app for videos, with no view: it plays an MP3's sound alone).
 * Times are seconds, as both platforms count them.
 */
export interface AudioEvents {
  /** About four times a second while playing, and after a seek. */
  time: (sec: number) => void;
  /** The file played to its end. */
  ended: () => void;
  /** The file could not be loaded or played (a lost network, a refused link). */
  failed: () => void;
  /** Playing or not, as the platform says (a call or another app's sound can pause it: board ListenStates2). */
  playing: (on: boolean) => void;
}

export interface AudioPlayer {
  /** Loads a file and plays it from `startSec` at `rate`. */
  load(url: string, startSec: number, rate: number): void;
  play(): void;
  pause(): void;
  seek(sec: number): void;
  setRate(rate: number): void;
  /** Stops and lets go of the sound for good. */
  release(): void;
}

export type CreateAudioPlayer = (events: AudioEvents) => AudioPlayer;
