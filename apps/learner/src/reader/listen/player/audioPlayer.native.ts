import { createVideoPlayer } from 'expo-video';
import type { AudioEvents, AudioPlayer } from './port';

/**
 * The phone's and tablet's Listen player: expo-video's player (already in the app for the note's videos) with no view,
 * which plays an MP3's sound alone. It never mixes with another app's sound (board ListenStates2: "it never talks over
 * another app"). Playing with the screen locked needs the background audio mode and a new build: a later part.
 */
export function createAudioPlayer(events: AudioEvents): AudioPlayer {
  const player = createVideoPlayer(null);
  player.timeUpdateEventInterval = 0.25;
  player.preservesPitch = true;
  player.audioMixingMode = 'doNotMix';
  let seekTo: number | null = null;
  let wanted = false;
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
    load(url, startSec, rate) {
      wanted = true;
      seekTo = startSec;
      player.playbackRate = rate;
      player.replace({ uri: url });
    },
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
