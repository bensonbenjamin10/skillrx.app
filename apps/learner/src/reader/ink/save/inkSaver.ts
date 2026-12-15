import type { SkillRxClient } from '@skillrx/api-client';
import { AppState } from 'react-native';
import { network } from '../../../network/status';
import { forgetOnSignOut } from '../../../session/signedOut';
import { PEN_ON } from '../flag';
import { EMPTY_QUEUE, type InkQueue } from './queue';
import { createInkSaver, type InkSaver } from './saver';
import { inkShelf } from './shelf';

let line: { doctorId: string; saver: InkSaver; stop: () => void } | null = null;

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * The signed-in doctor's ink saver (R1-168), one for the app, so a change keeps going after its note is left: every
 * note's changes go through it in order. The queue kept on the device is read once and goes first; nothing is written
 * back until it has been read (so a stroke made meanwhile never overwrites it). It sends again by itself when the
 * network is back and when the app comes to the front. Deleted, with the queue on the device, on sign-out.
 */
export function inkSaverFor(client: SkillRxClient, doctorId: string): InkSaver {
  if (line?.doctorId === doctorId) return line.saver;
  line?.stop();
  let loaded = false;
  let kept: InkQueue = EMPTY_QUEUE;
  let latest: InkQueue | null = null;
  let stopped = false;
  const keep = (q: InkQueue) => {
    if (stopped) return;
    if (!loaded) {
      latest = q;
      return;
    }
    const was = kept;
    kept = q;
    void inkShelf.keep(doctorId, was, q);
  };
  const saver = createInkSaver({
    change: (changeId, body) => client.ink.change({ changeId }, body),
    sync: (body) => client.ink.sync(body),
    keep,
    online: network.online,
    wait: sleep,
    log: (code, detail) => console.warn(code, detail ?? ''),
  });
  void inkShelf.load(doctorId).then((q) => {
    if (stopped) return;
    loaded = true;
    kept = q;
    if (q.sends.length) saver.restore(q);
    else if (latest) keep(latest);
  });
  let wasOnline = network.online();
  const offNetwork = network.subscribe(() => {
    const now = network.online();
    if (now && !wasOnline) void saver.pump(true);
    wasOnline = now;
  });
  const front = AppState.addEventListener('change', (s) => s === 'active' && void saver.pump(true));
  const stop = () => {
    stopped = true;
    offNetwork();
    front.remove();
    saver.dispose();
  };
  line = { doctorId, saver, stop };
  return saver;
}

// With the pen off nothing is ever queued: the sign-out has nothing to delete (and touches no device store).
if (PEN_ON) forgetOnSignOut(() => {
  // The old line stops: a send that answers after sign-out writes nothing back for the next doctor.
  line?.stop();
  line = null;
  void inkShelf.forget();
});
