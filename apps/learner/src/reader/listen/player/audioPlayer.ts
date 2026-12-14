import type { AudioEvents, AudioPlayer } from './port';

/** A moment of silence: played inside the doctor's tap so Safari lets this element play the voice after awaits. */
const SILENCE = 'data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==';

/**
 * The web's Listen player: one `HTMLAudioElement`, never in the page; the next section's file plays in the same element.
 * The voice's first file loads only after the manifest and the media pass are read, outside the tap, which iOS and
 * iPadOS Safari refuse; so the tap primes the element with a moment of silence first (review M3). A play that a
 * pause or a new file cut short (`AbortError`) is not a failure; one the browser refuses (`NotAllowedError`) waits
 * paused for the doctor's play.
 */
export function createAudioPlayer(events: AudioEvents): AudioPlayer {
  const el = new Audio();
  el.preload = 'auto';
  let seekTo: number | null = null;
  let wanted = false;
  /** Silence is in the element (priming): its events are not the voice's. */
  let priming = false;
  let unlocked = false;
  const played = (p: Promise<void>) =>
    void p.then(
      () => void (unlocked = true),
      (e: unknown) => {
        const name = (e as { name?: string } | null)?.name;
        if (name === 'AbortError' || priming) return;
        if (name === 'NotAllowedError') return events.refused();
        events.failed();
      },
    );
  const voice = (f: () => void) => () => {
    if (!priming) f();
  };
  const onTime = voice(() => events.time(el.currentTime));
  const onMeta = voice(() => {
    if (seekTo !== null) el.currentTime = seekTo;
    seekTo = null;
    if (wanted) played(el.play());
  });
  const onEnded = voice(() => events.ended());
  const onError = voice(() => events.failed());
  const onPlay = voice(() => events.playing(true));
  const onPause = voice(() => events.playing(false));
  const listeners: [string, () => void][] = [
    ['timeupdate', onTime],
    ['seeked', onTime],
    ['loadedmetadata', onMeta],
    ['ended', onEnded],
    ['error', onError],
    ['play', onPlay],
    ['pause', onPause],
  ];
  for (const [k, f] of listeners) el.addEventListener(k, f);
  return {
    load(url, startSec, rate, autoplay) {
      priming = false;
      wanted = autoplay;
      seekTo = startSec;
      el.src = url;
      el.playbackRate = rate;
      el.defaultPlaybackRate = rate;
      el.load();
    },
    prime() {
      if (unlocked) return;
      priming = true;
      el.src = SILENCE;
      played(
        el.play().then(() => {
          if (priming) el.pause();
        }),
      );
    },
    play() {
      wanted = true;
      played(el.play());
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
      for (const [k, f] of listeners) el.removeEventListener(k, f);
      el.removeAttribute('src');
      el.load();
    },
  };
}
