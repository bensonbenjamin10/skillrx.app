import type { AdminGrantBody, EntitlementResponse } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { AppError } from '../../../platform/errors';
import type { PlanGrants } from '../repository/grants';
import { DEFAULT_BILLING_CONFIG } from './config';
import { AdminGrantsService } from './grants.service';

const DOCTOR = '6f1c1a52-6d1e-4b7e-9a51-0c6a3f6f2a10';
const NOW = new Date('2026-12-16T06:00:00Z');
const DAY = 86_400_000;
const free: EntitlementResponse = { entitlement: { active: false, plan: null, planName: null, periodEnd: null, source: null, willRenew: false }, pending: false, yourPlan: null };

function setup(o: { enabled?: boolean; exists?: boolean; closing?: boolean; outcome?: 'granted' | 'already' | 'conflict'; ended?: number } = {}) {
  const calls: string[] = [];
  const grants: PlanGrants = {
    open: async () => [{ id: 'g1', plan: 'yearly', periodStart: NOW, periodEnd: new Date(NOW.getTime() + 365 * DAY) }],
    grant: async (i) => (calls.push(`grant:${i.plan}:${i.end.toISOString()}:${i.by.reason}`), o.outcome ?? 'granted'),
    revokeAll: async (i) => (calls.push(`revoke:${i.by.reason}`), o.ended ?? 1),
  };
  const directory = {
    findByTypedPhone: async () => ({ doctorId: DOCTOR, displayName: 'Benson', phoneLast4: '4321' }),
    exists: async () => o.exists ?? true,
    closing: async () => o.closing ?? false,
    contactOf: async () => ({ phone: '+919876554321', firstName: 'Benson' }),
  };
  const svc = new AdminGrantsService(grants, DEFAULT_BILLING_CONFIG, { entitlement: async () => free }, directory, o.enabled ?? true);
  return { svc, calls };
}
const body = (over: Partial<AdminGrantBody> = {}): AdminGrantBody => ({ grantId: DOCTOR, plan: 'yearly', endsAt: new Date(NOW.getTime() + 30 * DAY).toISOString(), reason: 'testing', ...over });
const code = (p: Promise<unknown>) => p.then(() => 'ok', (e: unknown) => (e instanceof AppError ? e.code : e));

describe('AdminGrantsService', () => {
  it('previews the account with each plan’s default end, the open grants and whether grants are on', async () => {
    const p = await setup({ enabled: false }).svc.preview('98765 54321', NOW);
    expect([p.doctorId, p.phoneLast4, p.grantsEnabled, p.closing]).toEqual([DOCTOR, '4321', false, false]);
    expect(p.plans.map((x) => [x.id, x.defaultEndsAt])).toEqual([['yearly', '2027-12-16T06:00:00.000Z'], ['monthly', '2027-01-16T06:00:00.000Z']]);
    expect(p.grants).toEqual([{ id: 'g1', plan: 'yearly', planName: 'Yearly', periodStart: NOW.toISOString(), periodEnd: '2027-12-16T06:00:00.000Z' }]);
  });

  it('grants a configured plan to an end in the future, with the admin’s reason', async () => {
    const { svc, calls } = setup();
    const r = await svc.grant('admin', DOCTOR, body(), NOW);
    expect([r.outcome, r.ended, calls]).toEqual(['granted', 0, [`grant:yearly:${body().endsAt}:testing`]]);
    expect((await setup({ outcome: 'already' }).svc.grant('admin', DOCTOR, body(), NOW)).outcome).toBe('already');
  });

  it('refuses a grantId already used for another account or plan with CONFLICT (PR 217 review, m1)', async () => {
    const err = await setup({ outcome: 'conflict' }).svc.grant('admin', DOCTOR, body(), NOW).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(AppError);
    expect([(err as AppError).code, (err as AppError).issues?.[0]?.path]).toEqual(['CONFLICT', 'grantId']);
  });

  it('refuses with grants off, an unknown plan or account, a closing account, or an end out of range; writes nothing', async () => {
    const off = setup({ enabled: false });
    expect(await code(off.svc.grant('admin', DOCTOR, body(), NOW))).toBe('GRANTS_OFF');
    expect(await code(setup().svc.grant('admin', DOCTOR, body({ plan: 'lifetime' }), NOW))).toBe('NOT_FOUND');
    expect(await code(setup({ exists: false }).svc.grant('admin', DOCTOR, body(), NOW))).toBe('NOT_FOUND');
    expect(await code(setup({ closing: true }).svc.grant('admin', DOCTOR, body(), NOW))).toBe('ACCOUNT_CLOSING');
    expect(await code(setup().svc.grant('admin', DOCTOR, body({ endsAt: NOW.toISOString() }), NOW))).toBe('VALIDATION_FAILED');
    expect(await code(setup().svc.grant('admin', DOCTOR, body({ endsAt: new Date(NOW.getTime() + 800 * DAY).toISOString() }), NOW))).toBe('VALIDATION_FAILED');
    expect(off.calls).toEqual([]);
  });

  it('ends grants even with grants off, so a grant is never stuck; says none when there was nothing', async () => {
    const off = setup({ enabled: false });
    expect(await off.svc.revoke('admin', DOCTOR, 'done', NOW)).toMatchObject({ outcome: 'revoked', ended: 1 });
    expect(off.calls).toEqual(['revoke:done']);
    expect(await setup({ ended: 0 }).svc.revoke('admin', DOCTOR, 'done', NOW)).toMatchObject({ outcome: 'none', ended: 0 });
    expect(await code(setup({ exists: false }).svc.revoke('admin', DOCTOR, 'done', NOW))).toBe('NOT_FOUND');
  });
});
