import type { SkillRxClient } from '@skillrx/api-client';
import { AppState } from 'react-native';
import { network } from '../../../network/status';
import { forgetOnSignOut, sendBeforeSignOut, type SignOutWhy } from '../../../session/signedOut';
import { PEN_ON } from '../flag';
import { createKeeper } from './keeper';
import { createInkSaver, type InkSaver } from './saver';
import { inkSaved } from './saved';
import { inkShelf } from './shelf';
import { whoseInk } from './whoseInk';
import { logCode, type LogDetail } from '../log';

let line: { doctorId: string; saver: InkSaver; flush: () => Promise<void>; stop: () => void } | null = null;

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const warn = (code: string, detail?: Record<string, unknown>) => logCode(code, detail as LogDetail | undefined);

/**
 * The signed-in doctor's ink saver (R1-168), one for the app, so a change keeps going after its note is left: every
 * note's changes go through it in order. The queue kept on the device (`keeper.ts`, `shelf.ts`) is read once and goes
 * first; nothing is written back until it has been. It sends again by itself when the network is back and when the
 * app comes to the front. What waits on the device is deleted only when her account goes or another doctor signs in
 * (`whoseInk`, review M2).
 */
export function inkSaverFor(client: SkillRxClient, doctorId: string): InkSaver {
  if (line?.doctorId === doctorId) return line.saver;
  line?.stop();
  const keeper = createKeeper({ shelf: inkShelf, doctorId, wait: sleep, log: warn });
  const saver = createInkSaver({
    // Once the server keeps a change, counts of her ink on that note are asked again (the Library's pen: review M4).
    change: (changeId, body) => client.ink.change({ changeId }, body).then((r) => (inkSaved(body.topic), r)),
    sync: (body) =>
      client.ink.sync(body).then((r) => {
        for (const t of new Set(body.changes.map((c) => c.change.topic))) inkSaved(t);
        return r;
      }),
    keep: keeper.keep,
    online: network.online,
    wait: sleep,
    log: warn,
  });
  void keeper.load((q) => saver.restore(q));
  let wasOnline = network.online();
  const offNetwork = network.subscribe(() => {
    const now = network.online();
    if (now && !wasOnline) void saver.pump(true);
    wasOnline = now;
  });
  const front = AppState.addEventListener('change', (s) => s === 'active' && void saver.pump(true));
  const stop = () => {
    keeper.stop();
    offNetwork();
    front.remove();
    saver.dispose();
  };
  const flush = async () => {
    await saver.pump(true);
    // What could not go is on the device before the line stops, the last stroke too.
    await keeper.keep(saver.queue());
  };
  line = { doctorId, saver, flush, stop };
  return saver;
}

/** The doctor changed (`whoseInk`): the line stops, and her ink stays or goes. */
function signedOut(why: SignOutWhy): void {
  const plan = whoseInk(why, line?.doctorId ?? null);
  if (plan.stop) {
    line?.stop();
    line = null;
  }
  const failed = () => warn('READER_PEN_FORGET_FAILED');
  if (plan.forget === 'all') void inkShelf.forgetAll().catch(failed);
  if (plan.forget === 'others' && why.kind === 'signedIn') void inkShelf.forgetOthers(why.doctorId).catch(failed);
}

// With the pen off nothing is ever queued: the sign-out has nothing to send or delete (and touches no device store).
if (PEN_ON) {
  sendBeforeSignOut(async () => line?.flush());
  forgetOnSignOut(signedOut);
}
