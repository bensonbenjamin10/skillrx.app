import { describe, expect, it } from 'vitest';
import { AD_NOTICE_VERSION, TERMS_VERSION, type CodeChannel } from '@skillrx/contracts';
import { ReservationBusy, type Accounts, type DoctorRow } from '../repository/accounts';
import type { RotateResult, Sessions } from '../repository/sessions';
import { SignInService } from './sign-in.service';
import { TokenService } from './tokens';
import type { CheckOutcome, StartOutcome, VerificationPort } from './verification';

const phone = '+919812345678';
const ip = '1.2.3.4';
const now = new Date('2026-12-11T10:00:00Z');
const doctor: DoctorRow = { id: '6f1c0c8e-2b9a-4b8e-9d4e-0d2a5f3c1a11', phoneE164: phone, displayName: null, credentials: null, termsVersion: 'v', adMeasurement: false };

interface Opts {
  start?: (c: CodeChannel) => StartOutcome;
  check?: CheckOutcome;
  refusal?: string;
  last?: string | null;
  rotate?: RotateResult;
  /** Wrong tries already counted at this phone's code, and from this source. */
  tries?: { phone: number; source: number };
  /** No code was sent to the phone in the window. */
  noCode?: boolean;
  /** The reservation's lock timed out. */
  busy?: boolean;
  /** Recording the vendor's verdict fails. */
  settleFails?: boolean;
  /** The doctor's row went (the account's deletion ran) before a refresh token could be written for it. */
  doctorGone?: boolean;
}
/** What the driver throws for a foreign key with no parent row, as drizzle wraps it. */
const gone = () => new Error('Failed query', { cause: Object.assign(new Error('violates foreign key constraint'), { code: '23503' }) });
function setup(opts: Opts = {}) {
  const started: CodeChannel[] = [];
  const revoked: string[] = [];
  const reserved: string[] = [];
  const signedIn: Parameters<Accounts['signIn']>[3][] = [];
  const released: string[] = [];
  const settled: string[] = [];
  const checkReleased: string[] = [];
  let purgedBefore: Date | null = null;
  let checks = 0;
  const verification: VerificationPort = {
    start: async (_p, c) => { started.push(c); return opts.start?.(c) ?? { ok: true }; },
    check: async () => { checks += 1; return opts.check ?? 'approved'; },
  };
  const accounts: Accounts = {
    signIn: async (_p, _t, _n, ad) => {
      signedIn.push(ad);
      return { ...doctor, adMeasurement: ad.ifNew.allowed, isNew: true };
    },
    setAdMeasurement: async () => ({ doctor, changed: false }),
    findById: async () => doctor,
    findByPhone: async () => doctor,
    setDisplayName: async (_id, displayName) => ({ ...doctor, displayName }),
    setCredentials: async (_id, credentials) => ({ ...doctor, credentials }),
    reserveSend: async (_p, _ip, c) => {
      if (opts.busy) throw new ReservationBusy();
      if (opts.refusal) return { ok: false, refusal: opts.refusal };
      reserved.push(c);
      return { ok: true, id: `r${reserved.length}` };
    },
    releaseSend: async (id) => { released.push(id); },
    lastUnusedChannel: async () => opts.last ?? null,
    reserveCheck: async (_p, _ip, _now, _w, decide) => {
      if (opts.busy) throw new ReservationBusy();
      if (opts.noCode) return { ok: false, noCode: true };
      const t = opts.tries ?? { phone: 0, source: 0 };
      const at = new Date('2026-12-11T09:58:00Z');
      const counts = { phone: { n: t.phone, oldest: t.phone ? at : null }, source: { n: t.source, oldest: t.source ? at : null }, ipHour: { n: 0, oldest: null } };
      const refusal = decide(counts);
      return refusal ? { ok: false, refusal } : { ok: true, id: 'c1', counts };
    },
    settleCheck: async (id, outcome) => {
      if (opts.settleFails) throw new Error('connection reset');
      settled.push(`${id}:${outcome}`);
    },
    releaseCheck: async (id) => { checkReleased.push(id); },
    purgeCodeLog: async (before) => { purgedBefore = before; return 3; },
  };
  const sessions: Sessions = {
    issue: async () => { if (opts.doctorGone) throw gone(); },
    rotate: async () => { if (opts.doctorGone) throw gone(); return opts.rotate ?? { kind: 'invalid' }; },
    revokeFamily: async (f) => { revoked.push(f); },
    revokeFamilyOf: async () => null,
    liveSuccessor: async () => null,
  };
  const svc = new SignInService(verification, accounts, sessions, new TokenService({ JWT_SECRET: 'k'.repeat(32) }));
  return { svc, signedIn, started, revoked, reserved, released, settled, checkReleased, checks: () => checks, purgedBefore: () => purgedBefore };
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
    await expect(setup({ check: 'wrong' }).svc.verify(phone, '111111', TERMS_VERSION, ip)).rejects.toMatchObject({ code: 'CODE_INVALID' });
    const expired = setup({ check: 'expired' });
    await expect(expired.svc.verify(phone, '111111', TERMS_VERSION, ip)).rejects.toMatchObject({ code: 'CODE_EXPIRED' });
    expect(expired.settled).toEqual(['c1:expired']);
  });
  it('a wrong code says how many tries are left, then that none are and when to come back', async () => {
    await expect(setup({ check: 'wrong' }).svc.verify(phone, '111111', TERMS_VERSION, ip, now)).rejects.toMatchObject({
      code: 'CODE_INVALID', message: 'That code is not right. 2 tries left.', details: { triesLeft: 2 },
    });
    await expect(setup({ check: 'wrong', tries: { phone: 3, source: 0 } }).svc.verify(phone, '111111', TERMS_VERSION, ip, now)).rejects.toMatchObject({
      details: { triesLeft: 1 }, message: /1 try left/,
    });
    await expect(setup({ check: 'wrong', tries: { phone: 2, source: 2 } }).svc.verify(phone, '111111', TERMS_VERSION, ip, now)).rejects.toMatchObject({
      details: { triesLeft: 0, retryAfterSeconds: 480 }, message: /No tries left. Try again in 8 minutes/,
    });
  });
  it('a locked-out source is refused before the vendor is asked', async () => {
    const s = setup({ tries: { phone: 3, source: 3 } });
    await expect(s.svc.verify(phone, '111111', TERMS_VERSION, ip, now)).rejects.toMatchObject({ code: 'RATE_LIMITED', details: { retryAfterSeconds: 480 } });
    expect(s.checks()).toBe(0);
  });
  it('a check the vendor never judged is un-counted; an approved one is settled', async () => {
    const down = setup({ check: 'unavailable' });
    await expect(down.svc.verify(phone, '111111', TERMS_VERSION, ip)).rejects.toMatchObject({ code: 'DEPENDENCY_UNAVAILABLE' });
    expect(down.checkReleased).toEqual(['c1']);
    const ok = setup();
    await ok.svc.verify(phone, '111111', TERMS_VERSION, ip);
    expect(ok.settled).toEqual(['c1:approved']);
  });
  it('with no code sent to the phone, a check is CODE_EXPIRED without asking the vendor', async () => {
    const s = setup({ noCode: true });
    await expect(s.svc.verify(phone, '111111', TERMS_VERSION, ip)).rejects.toMatchObject({ code: 'CODE_EXPIRED' });
    expect(s.checks()).toBe(0);
  });
  it('an approved code signs in even when recording the approval fails', async () => {
    const s = setup({ settleFails: true });
    expect((await s.svc.verify(phone, '111111', TERMS_VERSION, ip)).doctor.id).toBe(doctor.id);
    await expect(setup({ settleFails: true, check: 'expired' }).svc.verify(phone, '111111', TERMS_VERSION, ip)).rejects.toMatchObject({ code: 'CODE_EXPIRED' });
  });
  it('a lock timeout on a reservation is RATE_LIMITED, not INTERNAL, and asks no vendor', async () => {
    const s = setup({ busy: true });
    await expect(s.svc.verify(phone, '111111', TERMS_VERSION, ip)).rejects.toMatchObject({ code: 'RATE_LIMITED', details: undefined });
    expect(s.checks()).toBe(0);
    const send = setup({ busy: true });
    await expect(send.svc.start(phone, 'sms', ip)).rejects.toMatchObject({ code: 'RATE_LIMITED' });
    expect(send.started).toEqual([]);
  });
  it('refuses a landline or an invalid number on start and verify, before any count or vendor call', async () => {
    const s = setup();
    await expect(s.svc.start('+911123456789', undefined, ip)).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
    await expect(s.svc.verify('+915123456789', '111111', TERMS_VERSION, ip)).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
    expect([s.reserved, s.started, s.checks()]).toEqual([[], [], 0]);
  });
  it('purges the code log older than 30 days at most once an hour', async () => {
    const s = setup();
    s.svc.purgeNowAndThen(now);
    await Promise.resolve();
    expect(s.purgedBefore()).toEqual(new Date('2026-11-11T10:00:00Z'));
    expect(await s.svc.purgeCodeLog(now)).toBe(3);
  });
  it('old terms are TERMS_OUTDATED, without spending a try on the code', async () => {
    const s = setup();
    await expect(s.svc.verify(phone, '111111', '2020-01-01', ip)).rejects.toMatchObject({ code: 'TERMS_OUTDATED' });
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
  it('the notice\'s switch goes to the account write as rules, and the session carries the value (ADR-0023)', async () => {
    const s = setup();
    // An older build sends nothing: a new account starts off.
    expect((await s.svc.verify(phone, '111111', TERMS_VERSION, ip, now)).adMeasurement).toEqual({ allowed: false });
    // Untouched under the notice the server holds: on, and nothing that could turn an existing account on.
    const on = await s.svc.verify(phone, '111111', TERMS_VERSION, ip, now, { allowed: true, touched: false, notice: AD_NOTICE_VERSION, app: '1.0.0' });
    expect(on.adMeasurement).toEqual({ allowed: true });
    expect(s.signedIn[1]).toMatchObject({ ifNew: { allowed: true, source: 'sign_up', termsVersion: TERMS_VERSION }, turnOff: null });
    expect(s.signedIn[1]!.ifNew.noticeHash).toMatch(/^[0-9a-f]{64}$/);
    // Turned off in the notice: off for a new account, and the row that turns an existing one off.
    await s.svc.verify(phone, '111111', TERMS_VERSION, ip, now, { allowed: false, touched: true, notice: AD_NOTICE_VERSION, app: '1.0.0' });
    expect(s.signedIn[2]).toMatchObject({ ifNew: { allowed: false }, turnOff: { allowed: false, source: 'sign_in', touched: true } });
    // A notice this server does not hold never makes a yes.
    await s.svc.verify(phone, '111111', TERMS_VERSION, ip, now, { allowed: true, touched: false, notice: '2031-01-01', app: '9.0.0' });
    expect(s.signedIn[3]).toMatchObject({ ifNew: { allowed: false, noticeVersion: '2031-01-01', noticeHash: null }, turnOff: null });
  });
  it('a sign-in or a refresh that loses the race with the account\'s deletion is refused, never a 500', async () => {
    await expect(setup({ doctorGone: true }).svc.verify(phone, '111111', TERMS_VERSION, ip)).rejects.toMatchObject({ code: 'CODE_EXPIRED' });
    await expect(setup({ doctorGone: true }).svc.refresh('x'.repeat(43), now)).rejects.toMatchObject({ code: 'UNAUTHENTICATED' });
  });
});
