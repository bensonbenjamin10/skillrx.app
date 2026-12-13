import { describe, expect, it } from 'vitest';
import type { Accounts } from '../repository/accounts';
import type { Erasure, Erasures } from '../repository/erasures';
import { AccountDeletionAdminService } from './account-deletion-admin.service';
import type { AccountDeletionService } from './account-deletion.service';
import type { RolesService } from './roles.service';

const now = new Date('2027-01-12T12:00:00Z');
const MIN = 60_000;
const ago = (minutes: number) => new Date(now.getTime() - minutes * MIN);
const ADMIN = '+919876500001';
const phones: Record<string, string> = { asha: '+919876543210', boss: ADMIN, early: '+919876511111' };
const erasure = (doctorId: string, over: Partial<Erasure>): Erasure => ({ doctorId, requestId: 'r', requestedAt: ago(31 * 24 * 60), dueOn: '2027-01-12', eraseAfter: ago(5), state: 'pending', erasingSince: null, requestedBy: 'doctor', finishedAt: null, ...over });

function setup(rows: Erasure[] = [], standing: Record<string, Erasure> = {}) {
  const asked: { since: Date; limit: number }[] = [];
  const erasures = { list: async (since: Date, limit: number) => (asked.push({ since, limit }), rows.slice(0, limit)), find: async (id: string) => standing[id] ?? null } as unknown as Erasures;
  const accounts = {
    findById: async (id: string) => (phones[id] ? { id, phoneE164: phones[id], displayName: `Dr ${id}` } : null),
    findByPhone: async (phone: string) => {
      const id = Object.keys(phones).find((k) => phones[k] === phone);
      return id ? { id, phoneE164: phone, displayName: `Dr ${id}` } : null;
    },
  } as unknown as Accounts;
  const roles = { roleOfPhone: (p: string) => (p === ADMIN ? 'admin' : 'doctor') } as unknown as RolesService;
  const deletion = { read: async (id: string) => ({ read: id, request: standing[id] ? { dueOn: standing[id]!.dueOn } : null }) } as unknown as AccountDeletionService;
  return { svc: new AccountDeletionAdminService(erasures, accounts, roles, deletion, { ACCOUNT_DELETION_WINDOW_DAYS: 30 }), asked };
}

describe('an admin finds an account by its number', () => {
  it('however the number is typed, and answers with the last four digits only', async () => {
    const { svc } = setup();
    for (const typed of ['98765 43210', '9876543210', '+91 98765-43210', '09876543210', ' +919876543210 ', '0091 98765 43210'])
      expect(await svc.preview(typed, now), typed).toEqual({ doctorId: 'asha', displayName: 'Dr asha', phoneLast4: '3210', deletion: { read: 'asha', request: null }, requestedBy: null });
  });

  it('says who made the request that stands', async () => {
    const { svc } = setup([], { asha: erasure('asha', { requestedBy: 'admin' }), early: erasure('early', {}) });
    expect([(await svc.preview('98765 43210', now)).requestedBy, (await svc.preview('98765 11111', now)).requestedBy]).toEqual(['admin', 'doctor']);
  });

  it('says a number is not one, or is nobody’s', async () => {
    const { svc } = setup();
    for (const typed of ['12345 67890', '98765', 'asha', '+91 22 1234 5678', '971501234567', '0', `+91${'9'.repeat(30)}`]) await expect(svc.preview(typed, now), typed).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
    await expect(svc.preview('98765 00000', now)).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });
});

describe('the list an admin reads', () => {
  it('names what needs attention: held for an admin whose date has come, a deletion that has not started, a final sweep that is late', async () => {
    const { svc, asked } = setup([
      erasure('asha', {}), // due, and the tick takes it within a minute
      erasure('early', { eraseAfter: ago(11) }), // due for 11 minutes and not started: the tick is off or failing
      erasure('boss', {}), // due, but the number holds the admin role now
      erasure('boss', { eraseAfter: new Date(now.getTime() + MIN) }), // an admin whose date has not come is only waiting
      erasure('early', { eraseAfter: new Date(now.getTime() + 9 * 24 * 60 * MIN), requestedBy: 'admin' }),
      erasure('gone-1', { state: 'erasing', erasingSince: ago(25) }), // second pass due about now
      erasure('gone-2', { state: 'erasing', erasingSince: ago(31) }), // ten minutes past it: failing
      erasure('gone-3', { state: 'finished', erasingSince: ago(90), finishedAt: ago(70) }),
    ]);
    const out = await svc.list(now);
    expect(out.windowDays).toBe(30);
    expect(out.erasures.map((e) => `${e.doctorId}:${e.state}`)).toEqual(['asha:pending', 'early:stuck', 'boss:held', 'boss:pending', 'early:pending', 'gone-1:erasing', 'gone-2:overdue', 'gone-3:finished']);
    expect(out.erasures[0]!.doctor).toEqual({ displayName: 'Dr asha', phoneLast4: '3210' });
    expect(out.erasures[4]!.requestedBy).toBe('admin');
    // Once the account is deleted there is nobody to name.
    expect(out.erasures.slice(5).map((e) => e.doctor)).toEqual([null, null, null]);
    expect(out.erasures[7]!.finishedAt).toBe(ago(70).toISOString());
    expect(out.more).toBe(false);
    expect(asked).toEqual([{ since: new Date(now.getTime() - 30 * 86_400_000), limit: 201 }]);
  });

  it('is cut at 200 rows and says so (PR 74 review, L3)', async () => {
    const out = await setup(Array.from({ length: 201 }, (_, i) => erasure(`gone-${i}`, { state: 'finished', finishedAt: ago(i) }))).svc.list(now);
    expect([out.erasures.length, out.more]).toEqual([200, true]);
    expect((await setup(Array.from({ length: 200 }, (_, i) => erasure(`gone-${i}`, { state: 'finished', finishedAt: ago(i) }))).svc.list(now)).more).toBe(false);
  });
});
