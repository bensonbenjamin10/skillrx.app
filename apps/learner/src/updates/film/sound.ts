import { Asset } from 'expo-asset';
import type { Sound } from './soundPort';

/**
 * The web's: through Web Audio, whose gain is the one volume iPhone and iPad let a page set, and which plays on between
 * scenes once the doctor's tap let it begin. A sound that cannot be played is left out; the film goes on.
 */
let shared: AudioContext | null = null;
const context = (): AudioContext | null => (shared ??= typeof AudioContext === 'undefined' ? null : new AudioContext());

const files = new Map<string, Promise<AudioBuffer>>();
function fileOf(uri: string, ctx: AudioContext): Promise<AudioBuffer> {
  const known = files.get(uri);
  if (known) return known;
  const made = fetch(uri)
    .then((r) => r.arrayBuffer())
    .then((b) => ctx.decodeAudioData(b));
  files.set(uri, made);
  made.catch(() => files.delete(uri));
  return made;
}

export function createSound(asset: number, volume: number): Sound {
  const ctx = context();
  const gain = ctx?.createGain();
  if (gain) {
    gain.gain.value = volume;
    gain.connect(ctx!.destination);
  }
  let node: AudioBufferSourceNode | null = null;
  let wanted = false;
  /** Seconds into the file it stands at, and the context's time it last went on. */
  let at = 0;
  let since = 0;
  /** Each start and stop, so that a file that comes late knows whether it is still asked for. */
  let turn = 0;
  const stop = () => {
    turn++;
    if (!node) return;
    node.onended = null;
    node.stop();
    node.disconnect();
    node = null;
  };
  const go = () => {
    if (!ctx || !gain) return;
    stop();
    const mine = turn;
    if (ctx.state !== 'running') void ctx.resume().catch(() => undefined);
    fileOf(Asset.fromModule(asset).uri, ctx).then(
      (file) => {
        if (mine !== turn || !wanted || at >= file.duration) return;
        node = ctx.createBufferSource();
        node.buffer = file;
        node.connect(gain);
        since = ctx.currentTime;
        node.onended = () => {
          wanted = false;
        };
        node.start(0, at);
      },
      () => undefined,
    );
  };
  return {
    start() {
      wanted = true;
      at = 0;
      go();
    },
    pause() {
      if (node) at += ctx!.currentTime - since;
      wanted = false;
      stop();
    },
    resume() {
      if (wanted) return;
      wanted = true;
      go();
    },
    setVolume(v) {
      if (gain) gain.gain.value = v;
    },
    release() {
      wanted = false;
      stop();
      gain?.disconnect();
    },
  };
}
