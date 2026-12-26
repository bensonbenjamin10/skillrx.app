import { createVideoPlayer } from 'expo-video';
import type { AudioEvents, AudioPlayer } from './port';

/**
 * The phone's and tablet's Listen player: expo-video's player (already in the app for the note's videos) with no view,
 * which plays an MP3's sound alone. It never mixes with another app's sound (board ListenStates2: "it never talks over
 * another app"). Listen pauses it when the screen locks
 * (`useQuietWhenAway`): playing on needs the background audio mode and lock screen controls, a later part.
 */
export function createAudioPlayer(events: AudioEvents): AudioPlayer {
  const player = createVideoPlayer(null);
  player.timeUpdateEventInterval = 0.25;
  player.preservesPitch = true;
  player.audioMixingMode = 'doNotMix';
  let seekTo: number | null = null;
  let wanted = false;
  /** The latest load: a load overtaken by the next one reports nothing. */
  let gen = 0;
  const subs = [
    player.addListener('timeUpdate', (p) => events.time(p.currentTime)),
    player.addListener('playToEnd', () => events.ended()),
    player.addListener('playingChange', (p) => events.playing(p.isPlaying)),
    player.addListener('statusChange', (p) => {
      if (p.status === 'error') return events.failed();
      if (p.status !== 'readyToPlay') return;
      if (seekTo !== null) player.currentTime = seekTo;
      seekTo = null;
      if (wanted) player.play();
    }),
  ];
  return {
    load(url, startSec, rate, autoplay) {
      wanted = autoplay;
      seekTo = startSec;
      player.playbackRate = rate;
      const mine = ++gen;
      // Loaded off the main thread (review L10: the sync replace warns on iOS and can stall the note's scroll).
      player.replaceAsync({ uri: url }).catch(() => {
        if (mine === gen) events.failed();
      });
    },
    // The apps let sound start without a tap.
    prime() {},
    play() {
      wanted = true;
      player.play();
    },
    pause() {
      wanted = false;
      player.pause();
    },
    seek(sec) {
      if (player.status === 'readyToPlay') {
        player.currentTime = sec;
        events.time(sec);
      } else seekTo = sec;
    },
    setRate(rate) {
      player.playbackRate = rate;
    },
    release() {
      wanted = false;
      for (const s of subs) s.remove();
      player.release();
    },
  };
}
