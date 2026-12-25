import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { tabKeep } from './tabKeep';

const isText = (v: unknown): v is string => typeof v === 'string';
const box = new Map<string, string>();

describe('kept in this tab', () => {
  beforeEach(() => {
    box.clear();
    vi.stubGlobal('sessionStorage', { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => box.set(k, v), removeItem: (k: string) => box.delete(k) });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('comes back with its age, until it is too old, and is then gone', () => {
    const k = tabKeep('k', 60, isText);
    k.write('a', 1000);
    expect(k.read(31_000)).toEqual({ value: 'a', age: 30 });
    expect(k.read(61_000)).toBeNull();
    expect(box.size).toBe(0);
  });
  it('is nothing when forgotten, not whole, or not readable', () => {
    const k = tabKeep('k', 60, isText);
    k.write('a');
    k.write(null);
    expect(k.read()).toBeNull();
    box.set('k', JSON.stringify({ at: Date.now(), value: 7 }));
    expect(k.read()).toBeNull();
    box.set('k', '{');
    expect(k.read()).toBeNull();
  });
  it('with no tab to keep it in (the apps) it does nothing', () => {
    vi.stubGlobal('sessionStorage', undefined);
    const k = tabKeep('k', 60, isText);
    k.write('a');
    expect(k.read()).toBeNull();
  });
});

describe('the opening after a reload', () => {
  beforeEach(() => {
    box.clear();
    vi.resetModules();
    vi.stubGlobal('sessionStorage', { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => box.set(k, v), removeItem: (k: string) => box.delete(k) });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('has her answers and that they are being saved; nothing once they are dropped or wait for her choice', async () => {
    let m = await import('../start/draft');
    m.setStartDraft({ segment: 'resident', minutes: 30, name: 'Asha' });
    m.markSavingStart(true);
    vi.resetModules();
    m = await import('../start/draft');
    expect([m.startDraft().segment, m.startDraft().minutes, m.startDraft().name, m.isSavingStart()]).toEqual(['resident', 30, 'Asha', true]);
    m.setStartDraft({ awaitingChoice: true });
    expect(box.size).toBe(0);
    m.setStartDraft({ awaitingChoice: false });
    m.clearStartDraft();
    expect(box.size).toBe(0);
  });
  it('is forgotten by a sign-out on a page that never used it', async () => {
    let m = await import('../start/draft');
    m.setStartDraft({ segment: 'resident', name: 'Asha' });
    vi.resetModules();
    await import('./keptInTab');
    const { forgetSignedOutDoctor } = await import('./signedOut');
    forgetSignedOutDoctor({ kind: 'asked' });
    expect(box.size).toBe(0);
    m = await import('../start/draft');
    expect(m.startDraft().name).toBe('');
  });
  it('has the code on its way, its wait run down; nothing once she signs in or out', async () => {
    vi.useFakeTimers({ now: 1_000_000 });
    let m = await import('../sign-in/pending');
    m.setPendingSignIn({ phone: '+919812345678', channel: 'whatsapp', resendAfterSeconds: 30, alternatives: ['sms'], delayed: false });
    vi.setSystemTime(1_012_000);
    vi.resetModules();
    m = await import('../sign-in/pending');
    expect(m.pendingSignIn()).toMatchObject({ phone: '+919812345678', resendAfterSeconds: 18 });
    const { forgetSignedOutDoctor } = await import('./signedOut');
    forgetSignedOutDoctor({ kind: 'signedIn', doctorId: 'd' });
    expect([m.pendingSignIn(), box.size]).toEqual([null, 0]);
    vi.useRealTimers();
  });
});
