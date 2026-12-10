import { describe, expect, it } from 'vitest';
import type { CodeChannel } from '@skillrx/contracts';
import type { Accounts, DoctorRow } from '../repository/accounts';
import type { Sessions, SpendResult } from '../repository/sessions';
import { SignInService } from './sign-in.service';
import { TokenService } from './tokens';
import type { CheckOutcome, StartOutcome, VerificationPort } from './verification';

const phone = '+919812345678';
const doctor: DoctorRow = { id: '6f1c0c8e-2b9a-4b8e-9d4e-0d2a5f3c1a11', phoneE164: phone, displayName: null, termsVersion: 'v' };

function setup(opts: { start?: (c: CodeChannel) => StartOutcome; check?: CheckOutcome; counts?: number; spend?: SpendResult } = {}) {
  const started: CodeChannel[] = [];
  const revoked: string[] = [];
  const sends: string[] = [];
  const verification: VerificationPort = {
    start: async (_p, c) => { started.push(c); return opts.start?.(c) ?? { ok: true }; },
    check: async () => opts.check ?? 'approved',
  };
  const accounts: Accounts = {
    signIn: async () => ({ ...doctor, isNew: true }),
    findById: async () => doctor,
    recordSend: async (_p, _ip, c) => { sends.push(c); },
    countSends: async () => ({ phone10Min: opts.counts ?? 0, phoneDay: 0, ipHour: 0 }),
  };
  const sessions: Sessions = {
    issue: async () => undefined,
    spend: async () => opts.spend ?? { kind: 'invalid' },
    revokeFamily: async (f) => { revoked.push(f); },
    revokeFamilyOf: async () => undefined,
  };
  const svc = new SignInService(verification, accounts, sessions, new TokenService({ JWT_SECRET: 'k'.repeat(32) }));
  return { svc, started, revoked, sends };
}

describe('SignInService', () => {
  it('falls back to SMS when WhatsApp cannot reach the number, and says so', async () => {
    const s = setup({ start: (c) => (c === 'whatsapp' ? { ok: false, reason: 'channel_unavailable' } : { ok: true }) });
    expect(await s.svc.start(phone, 'whatsapp', '1.2.3.4')).toEqual({ channel: 'sms', resendAfterSeconds: 30 });
    expect(s.started).toEqual(['whatsapp', 'sms']);
    expect(s.sends).toEqual(['sms']);
  });
  it('refuses before calling the vendor when the send limit is reached', async () => {
    const s = setup({ counts: 3 });
    await expect(s.svc.start(phone, 'whatsapp', '1.2.3.4')).rejects.toMatchObject({ code: 'RATE_LIMITED' });
    expect(s.started).toEqual([]);
  });
  it('does not record a send that failed', async () => {
    const s = setup({ start: () => ({ ok: false, reason: 'unavailable' }) });
    await expect(s.svc.start(phone, 'sms', '1.2.3.4')).rejects.toMatchObject({ code: 'DEPENDENCY_UNAVAILABLE' });
    expect(s.sends).toEqual([]);
  });
  it('maps a wrong and an expired code to their own codes', async () => {
    await expect(setup({ check: 'wrong' }).svc.verify(phone, '111111', 'v')).rejects.toMatchObject({ code: 'CODE_INVALID' });
    await expect(setup({ check: 'expired' }).svc.verify(phone, '111111', 'v')).rejects.toMatchObject({ code: 'CODE_EXPIRED' });
  });
  it('a reused refresh token inside the race window is refused without revoking the family', async () => {
    const now = new Date('2026-12-10T10:00:10Z');
    const s = setup({ spend: { kind: 'reused', familyId: 'f1', rotatedAt: new Date('2026-12-10T10:00:00Z') } });
    await expect(s.svc.refresh('x'.repeat(43), now)).rejects.toMatchObject({ code: 'UNAUTHENTICATED' });
    expect(s.revoked).toEqual([]);
  });
  it('a reused refresh token after the race window revokes the whole family', async () => {
    const now = new Date('2026-12-10T10:05:00Z');
    const s = setup({ spend: { kind: 'reused', familyId: 'f1', rotatedAt: new Date('2026-12-10T10:00:00Z') } });
    await expect(s.svc.refresh('x'.repeat(43), now)).rejects.toMatchObject({ code: 'UNAUTHENTICATED' });
    expect(s.revoked).toEqual(['f1']);
  });
});
