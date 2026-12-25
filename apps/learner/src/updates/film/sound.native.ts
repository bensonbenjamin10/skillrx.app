import { createVideoPlayer } from 'expo-video';
import type { Sound } from './soundPort';

/** The phone's and tablet's: expo-video's player with no view, as Listen's voice, but under it: it never stops another sound of ours. */
export function createSound(asset: number, volume: number): Sound {
  const player = createVideoPlayer(asset);
  player.audioMixingMode = 'mixWithOthers';
  player.volume = volume;
  return {
    start() {
      player.currentTime = 0;
      player.play();
    },
    pause: () => player.pause(),
    resume: () => player.play(),
    setVolume(v) {
      player.volume = v;
    },
    release: () => player.release(),
  };
}
