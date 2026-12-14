import type { AudioEvents, AudioPlayer } from './port';

/**
 * The web's Listen player: one `HTMLAudioElement`, never in the page. The first play follows the doctor's tap on
 * Listen, so the browser allows it; the next section's file plays in the same element.
 */
export function createAudioPlayer(events: AudioEvents): AudioPlayer {
  const el = new Audio();
  el.preload = 'auto';
  let seekTo: number | null = null;
  let wanted = false;
  const onTime = () => events.time(el.currentTime);
  const onMeta = () => {
    if (seekTo !== null) el.currentTime = seekTo;
    seekTo = null;
    if (wanted) void el.play().catch(() => events.failed());
  };
  const onEnded = () => events.ended();
  const onError = () => events.failed();
  const onPlay = () => events.playing(true);
  const onPause = () => events.playing(false);
  el.addEventListener('timeupdate', onTime);
  el.addEventListener('seeked', onTime);
  el.addEventListener('loadedmetadata', onMeta);
  el.addEventListener('ended', onEnded);
  el.addEventListener('error', onError);
  el.addEventListener('play', onPlay);
  el.addEventListener('pause', onPause);
  return {
    load(url, startSec, rate) {
      wanted = true;
      seekTo = startSec;
      el.src = url;
      el.playbackRate = rate;
      el.defaultPlaybackRate = rate;
      el.load();
    },
    play() {
      wanted = true;
      void el.play().catch(() => events.failed());
    },
    pause() {
      wanted = false;
      el.pause();
    },
    seek(sec) {
      if (el.readyState === 0) seekTo = sec;
      else el.currentTime = sec;
    },
    setRate(rate) {
      el.playbackRate = rate;
      el.defaultPlaybackRate = rate;
    },
    release() {
      wanted = false;
      el.pause();
      el.removeEventListener('timeupdate', onTime);
      el.removeEventListener('seeked', onTime);
      el.removeEventListener('loadedmetadata', onMeta);
      el.removeEventListener('ended', onEnded);
      el.removeEventListener('error', onError);
      el.removeEventListener('play', onPlay);
      el.removeEventListener('pause', onPause);
      el.removeAttribute('src');
      el.load();
    },
  };
}
