import type { SkillRxClient } from '@skillrx/api-client';
import { describe, expect, it } from 'vitest';
import { forgetSignedOutDoctor } from '../../session/signedOut';
import { holdFor, holdReadFailed, noteHold, readHold } from './hold';

const req = { requestedAt: '2026-12-13T10:00:00.000Z', dueOn: '2027-01-12', daysLeft: 30 };
const clientWith = (me: () => Promise<unknown>) => ({ identity: { me } }) as unknown as SkillRxClient;
const tick = () => new Promise((r) => setTimeout(r, 0));

describe('the hold', () => {
  it('is unknown until read, then what /v1/me said, per doctor', async () => {
    forgetSignedOutDoctor({ kind: 'asked' });
    expect(holdFor('a')).toBeUndefined();
    readHold(clientWith(async () => ({ id: 'a', deletion: req })), 'a');
    await tick();
    expect(holdFor('a')).toEqual(req);
    expect(holdFor('b')).toBeUndefined();
    noteHold('a', null);
    expect(holdFor('a')).toBeNull();
  });

  it('a failed read lets screens through and can be asked again', async () => {
    forgetSignedOutDoctor({ kind: 'asked' });
    readHold(clientWith(async () => Promise.reject(new Error('offline'))), 'a');
    await tick();
    expect(holdFor('a')).toBeUndefined();
    expect(holdReadFailed('a')).toBe(true);
    readHold(clientWith(async () => ({ id: 'a', deletion: null })), 'a');
    expect(holdReadFailed('a')).toBe(false);
    await tick();
    expect(holdFor('a')).toBeNull();
  });

  it('a read that ends after a sign-out notes nothing', async () => {
    forgetSignedOutDoctor({ kind: 'asked' });
    let answer: (v: unknown) => void = () => undefined;
    readHold(clientWith(() => new Promise((r) => (answer = r))), 'a');
    forgetSignedOutDoctor({ kind: 'asked' });
    answer({ id: 'a', deletion: req });
    await tick();
    expect(holdFor('a')).toBeUndefined();
  });

  it('is forgotten at sign-out', () => {
    noteHold('a', req);
    forgetSignedOutDoctor({ kind: 'asked' });
    expect(holdFor('a')).toBeUndefined();
  });
});
