import { describe, expect, it } from 'vitest';
import type { AccountPlans } from '../../../platform/account-plan';
import type { DoctorZones } from '../../../platform/zones';
import type { Accounts } from '../repository/accounts';
import type { Erasure, Erasures } from '../repository/erasures';
import { AccountDeletionService } from './account-deletion.service';
import type { RolesService } from './roles.service';

const now = new Date('2027-01-12T12:00:00Z');
const request = (doctorId: string): Erasure => ({ doctorId, requestId: 'r', requestedAt: new Date('2026-12-13T08:00:00Z'), dueOn: '2027-01-12', eraseAfter: now, state: 'pending', erasingSince: null, requestedBy: 'doctor', finishedAt: null });

/** A tick over requests that are all due: those in `held` belong to admins and stay where they are. */
function setup(ids: readonly string[], held: ReadonlySet<string>) {
  const pending = new Set(ids);
  const begun: string[] = [];
  const erasures = {
    due: async (_now: Date, limit: number, except: readonly string[] = []) => ids.filter((id) => pending.has(id) && !except.includes(id)).slice(0, limit).map(request),
    begin: async (id: string) => {
      if (held.has(id)) return 'held' as const;
      pending.delete(id);
      begun.push(id);
      return 'begun' as const;
    },
    awaitingSecondPass: async () => [],
    withTickLock: async (fn: () => Promise<void>) => (await fn(), true),
  } as unknown as Erasures;
  const plans: AccountPlans = { planOf: async () => null };
  const svc = new AccountDeletionService(erasures, {} as Accounts, { roleOfPhone: () => 'doctor' } as unknown as RolesService, {} as DoctorZones, plans, [], [], { ACCOUNT_DELETION_WINDOW_DAYS: 30 });
  return { svc, begun };
}

describe('the deletion tick and requests that cannot start (PR 73 review, L4)', () => {
  it('held requests, however many and however old, never take the place of one that can start', async () => {
    const admins = Array.from({ length: 60 }, (_, i) => `admin-${i}`);
    const { svc, begun } = setup([...admins, 'asha', 'ravi'], new Set(admins));
    const out = process.stdout.write.bind(process.stdout);
    process.stdout.write = (() => true) as typeof process.stdout.write; // 60 "held" lines are not this test's subject
    try {
      expect(await svc.tick(now)).toEqual({ locked: false, begun: 2, held: 60, finished: 0, failed: 0 });
    } finally {
      process.stdout.write = out;
    }
    expect(begun).toEqual(['asha', 'ravi']);
  });

  it('begins at most 50 accounts in one tick; the rest wait a minute', async () => {
    const { svc, begun } = setup(Array.from({ length: 70 }, (_, i) => `d-${i}`), new Set());
    const out = process.stdout.write.bind(process.stdout);
    process.stdout.write = (() => true) as typeof process.stdout.write;
    try {
      expect((await svc.tick(now)).begun).toBe(50);
      expect((await svc.tick(now)).begun).toBe(20);
    } finally {
      process.stdout.write = out;
    }
    expect(begun).toHaveLength(70);
  });
});
