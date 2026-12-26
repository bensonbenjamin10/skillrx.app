import type { SkillRxClient } from '@skillrx/api-client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { penFrame } from '../pen/frame';
import { addChange } from '../pen/steps';
import { buildStrokes } from '../pen/stroke';
import { BLOCKS, TABLET_HERE } from '../testInk';

const { files, net } = vi.hoisted(() => ({ files: new Map<string, Map<string, string>>(), net: { online: true } }));
vi.mock('react-native', () => ({ AppState: { addEventListener: () => ({ remove: () => {} }) } }));
vi.mock('../flag', () => ({ PEN_ON: true }));
vi.mock('../log', () => ({ logCode: () => {} }));
vi.mock('../../../network/status', () => ({ network: { online: () => net.online, subscribe: () => () => {} } }));
vi.mock('./disk', () => ({
  inkDisk: {
    doctors: async () => [...files.keys()],
    names: async (d: string) => [...(files.get(d)?.keys() ?? [])],
    read: async (d: string, name: string) => files.get(d)?.get(name) ?? null,
    write: async (d: string, name: string, raw: string) => void (files.get(d) ?? files.set(d, new Map()).get(d)!).set(name, raw),
    remove: async (d: string, name: string) => void files.get(d)?.delete(name),
    forget: async (d: string) => void files.delete(d),
  },
}));

const { forgetSignedOutDoctor, sendUnsent } = await import('../../../session/signedOut');
const { inkSaverFor } = await import('./inkSaver');

const DOCTOR = '11111111-1111-4111-8111-111111111111';
let n = 0;
const id = () => `99999999-9999-4999-8999-${String(++n).padStart(12, '0')}`;
const frame = penFrame(TABLET_HERE, 'tablet')!;
const rect = { block: 'b-b', x: 0, y: 0, width: 680, height: 100, own: false, space: 'px' as const };
const stroke = () => addChange(id(), 'fuo', 2, frame, buildStrokes({ tool: 'pen', colour: 'red', points: [{ x: 10, y: 10 }, { x: 200, y: 10 }] }, rect, frame.width, id), BLOCKS);
const settle = () => new Promise((r) => setTimeout(r, 5));

function device() {
  const change = vi.fn(async () => ({ applied: true, step: 1, rev: 1, dropped: [] }));
  return { change, client: { ink: { change, sync: vi.fn() } } as unknown as SkillRxClient };
}
const write = (client: SkillRxClient) => {
  const c = stroke();
  inkSaverFor(client, DOCTOR).add({ id: c.id, topic: 'fuo', step: 1, applied: true }, c.body);
};
/** What the session does when she taps Sign out. */
const signOut = async (accountGone = false) => {
  if (!accountGone) await sendUnsent();
  forgetSignedOutDoctor({ kind: 'asked', accountGone });
  await settle();
};
const kept = () => files.get(DOCTOR)?.size ?? 0;

describe('signing out with ink not yet sent (R1-330)', () => {
  beforeEach(() => {
    files.clear();
    net.online = true;
  });
  // The line running for the last test's doctor stops with it.
  afterEach(() => forgetSignedOutDoctor({ kind: 'ended' }));

  it('offline: it stays on the device, and goes when she signs in again', async () => {
    net.online = false;
    const before = device();
    write(before.client);
    await signOut();
    expect(before.change).not.toHaveBeenCalled();
    expect(kept()).toBeGreaterThan(0);

    net.online = true;
    const after = device();
    forgetSignedOutDoctor({ kind: 'signedIn', doctorId: DOCTOR });
    inkSaverFor(after.client, DOCTOR);
    await settle();
    expect(after.change).toHaveBeenCalledTimes(1);
    expect(kept()).toBe(0);
  });

  it('online: it is sent before the session ends, and nothing stays', async () => {
    const { change, client } = device();
    write(client);
    await sendUnsent();
    expect(change).toHaveBeenCalledTimes(1);
    await signOut();
    expect(kept()).toBe(0);
  });

  it('her account deleted, or another doctor signing in: it goes', async () => {
    net.online = false;
    write(device().client);
    await settle();
    expect(kept()).toBeGreaterThan(0);
    await signOut(true);
    expect(files.size).toBe(0);

    write(device().client);
    await signOut();
    forgetSignedOutDoctor({ kind: 'signedIn', doctorId: '22222222-2222-4222-8222-222222222222' });
    await settle();
    expect(files.size).toBe(0);
  });
});
