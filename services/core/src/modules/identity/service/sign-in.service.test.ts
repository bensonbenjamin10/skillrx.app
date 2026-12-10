import { describe, expect, it } from 'vitest';
import { TERMS_VERSION, type CodeChannel } from '@skillrx/contracts';
import type { Accounts, DoctorRow } from '../repository/accounts';
import type { RotateResult, Sessions } from '../repository/sessions';
import { SignInService } from './sign-in.service';
import { TokenService } from './tokens';
import type { CheckOutcome, StartOutcome, VerificationPort } from './verification';

const phone = '+919812345678';
const doctor: DoctorRow = { id: '6f1c0c8e-2b9a-4b8e-9d4e-0d2a5f3c1a11', phoneE164: phone, displayName: null, credentials: null, termsVersion: 'v' };

interface Opts {
  start?: (c: CodeChannel) => StartOutcome;
  check?: CheckOutcome;
  refusal?: string;
  last?: string | null;
  rotate?: RotateResult;
}
function setup(opts: Opts = {}) {
  const started: CodeChannel[] = [];
  const revoked: string[] = [];
  const reserved: string[] = [];
  const released: string[] = [];
  let checks = 0;
  const verification: VerificationPort = {
    start: async (_p, c) => { started.push(c); return opts.start?.(c) ?? { ok: true }; },
    check: async () => { checks += 1; return opts.check ?? 'approved'; },
  };
  const accounts: Accounts = {
    signIn: async () => ({ ...doctor, isNew: true }),
    findById: async () => doctor,
    setDisplayName: async (_id, displayName) => ({ ...doctor, displayName }),
    setCredentials: async (_id, credentials) => ({ ...doctor, credentials }),
    reserveSend: async (_p, _ip, c) => {
      if (opts.refusal) return { ok: false, refusal: opts.refusal };
      reserved.push(c);
      return { ok: true, id: `r${reserved.length}` };
    },
    releaseSend: async (id) => { released.push(id); },
    lastUnusedChannel: async () => opts.last ?? null,
  };
  const sessions: Sessions = {
    issue: async () => undefined,
    rotate: async () => opts.rotate ?? { kind: 'invalid' },
    revokeFamily: async (f) => { revoked.push(f); },
    revokeFamilyOf: async () => undefined,
    liveSuccessor: async () => null,
  };
  const svc = new SignInService(verification, accounts, sessions, new TokenService({ JWT_SECRET: 'k'.repeat(32) }));
  return { svc, started, revoked, reserved, released, checks: () => checks };
}

describe('SignInService.start', () => {
  it('sends by WhatsApp and offers SMS as the alternative', async () => {
    const s = setup();
    expect(await s.svc.start(phone, 'whatsapp', '1.2.3.4')).toEqual({ channel: 'whatsapp', resendAfterSeconds: 30, alternatives: ['sms'] });
  });
  it('a resend soon after a WhatsApp send goes by SMS, since WhatsApp cannot report non-delivery', async () => {
    const s = setup({ last: 'whatsapp' });
    expect((await s.svc.start(phone, undefined, '1.2.3.4')).channel).toBe('sms');
    expect(s.started).toEqual(['sms']);
  });
  it('an explicit WhatsApp request is honoured even after an unused WhatsApp code', async () => {
    const s = setup({ last: 'whatsapp' });
    expect((await s.svc.start(phone, 'whatsapp', '1.2.3.4')).channel).toBe('whatsapp');
  });
  it('falls back to SMS when WhatsApp is not set up, counting both sends and un-counting the failed one', async () => {
    const s = setup({ start: (c) => (c === 'whatsapp' ? { ok: false, reason: 'channel_unavailable' } : { ok: true }) });
    expect((await s.svc.start(phone, 'whatsapp', '1.2.3.4')).channel).toBe('sms');
    expect(s.reserved).toEqual(['whatsapp', 'sms']);
    expect(s.released).toEqual(['r1']);
  });
  it('refuses before calling the vendor when a limit is reached', async () => {
    const s = setup({ refusal: 'Too many codes' });
    await expect(s.svc.start(phone, 'whatsapp', '1.2.3.4')).rejects.toMatchObject({ code: 'RATE_LIMITED' });
    expect(s.started).toEqual([]);
  });
  it('un-counts a send that failed, but keeps one that timed out (it may still arrive)', async () => {
    const failed = setup({ start: () => ({ ok: false, reason: 'unavailable' }) });
    await expect(failed.svc.start(phone, 'sms', '1.2.3.4')).rejects.toMatchObject({ code: 'DEPENDENCY_UNAVAILABLE' });
    expect(failed.released).toEqual(['r1']);
    const slow = setup({ start: () => ({ ok: false, reason: 'unknown' }) });
    await expect(slow.svc.start(phone, 'sms', '1.2.3.4')).rejects.toMatchObject({ code: 'CODE_DELAYED' });
    expect(slow.released).toEqual([]);
  });
});

describe('SignInService.verify and refresh', () => {
  it('maps a wrong and an expired code to their own codes', async () => {
    await expect(setup({ check: 'wrong' }).svc.verify(phone, '111111', TERMS_VERSION)).rejects.toMatchObject({ code: 'CODE_INVALID' });
    await expect(setup({ check: 'expired' }).svc.verify(phone, '111111', TERMS_VERSION)).rejects.toMatchObject({ code: 'CODE_EXPIRED' });
  });
  it('old terms are TERMS_OUTDATED, without spending a try on the code', async () => {
    const s = setup();
    await expect(s.svc.verify(phone, '111111', '2020-01-01')).rejects.toMatchObject({ code: 'TERMS_OUTDATED' });
    expect(s.checks()).toBe(0);
  });
  it('a reuse inside the race window whose successor is gone is a retryable CONFLICT and revokes nothing', async () => {
    const s = setup({ rotate: { kind: 'reused', familyId: 'f1', rotatedAt: new Date('2026-12-10T10:00:00Z') } });
    await expect(s.svc.refresh('x'.repeat(43), new Date('2026-12-10T10:00:10Z'))).rejects.toMatchObject({ code: 'CONFLICT' });
    expect(s.revoked).toEqual([]);
  });
  it('a reuse after the race window revokes the whole family and signs out', async () => {
    const s = setup({ rotate: { kind: 'reused', familyId: 'f1', rotatedAt: new Date('2026-12-10T10:00:00Z') } });
    await expect(s.svc.refresh('x'.repeat(43), new Date('2026-12-10T10:05:00Z'))).rejects.toMatchObject({ code: 'UNAUTHENTICATED' });
    expect(s.revoked).toEqual(['f1']);
  });
});
