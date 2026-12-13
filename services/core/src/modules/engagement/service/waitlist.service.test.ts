import { describe, expect, it, vi } from 'vitest';
import { AesGcmPhoneSealer } from '../../../adapters/crypto/aes-gcm-phone-sealer';
import { log } from '../../../platform/log';
import type { CatalogueService } from '../../curriculum';
import { WAITLIST_LEAVES_PER_ADDRESS, WAITLIST_PER_ADDRESS } from '../domain/waitlist';
import type { WaitlistStore, WaitlistTake } from '../repository/waitlist';
import { addressKey, WaitlistService } from './waitlist.service';

const SECRET = 'test-secret-test-secret-test-secret-0123';
const PHONE = '+919812345678';
const sealer = new AesGcmPhoneSealer(Buffer.alloc(32, 3).toString('base64'));
const catalogue = { specialty: (id: string) => (id === 'general-surgery' ? { id } : null) } as unknown as CatalogueService;

function make(over: { enabled?: boolean; sealed?: boolean; take?: WaitlistTake } = {}) {
  const store = {
    take: vi.fn(async (): Promise<WaitlistTake> => over.take ?? { ok: true, all: 1 }),
    takeLeave: vi.fn(async (): Promise<WaitlistTake> => over.take ?? { ok: true, all: null }),
    join: vi.fn(async () => undefined),
    leave: vi.fn(async () => 0),
    purge: vi.fn(async () => ({ counts: 0, rows: 0 })),
  } satisfies WaitlistStore;
  const service = new WaitlistService(store, over.sealed === false ? null : sealer, catalogue, { JWT_SECRET: SECRET, WAITLIST_ENABLED: over.enabled ?? true, WAITLIST_PER_DAY: 50 });
  return { store, service };
}
const fail = async (p: Promise<unknown>) => (await p.then(() => null, (e: unknown) => e)) as { code: string; details?: Record<string, unknown> } | null;
const join = { phone: PHONE, specialtyId: 'general-surgery', consent: true as const, consentVersion: '2026-12-14', ip: '49.36.1.2' };

describe("the website's waitlist", () => {
  it('keeps the number sealed and found by its hash, under the shares of the day', async () => {
    const { store, service } = make();
    const logged = vi.spyOn(log, 'info');
    expect(await service.join(join, new Date('2027-01-10T05:00:00Z'))).toEqual({ state: 'listed' });
    expect(store.take).toHaveBeenCalledWith('2027-01-10', addressKey(SECRET, '2027-01-10', '49.36.1.2'), { address: WAITLIST_PER_ADDRESS, all: 50 });
    const [entry] = store.join.mock.calls[0] as unknown as [{ phoneKey: string; phoneSealed: string; specialtyId: string; consentVersion: string }];
    expect(entry.phoneKey).toBe(sealer.find(PHONE));
    expect(entry.consentVersion).toBe('2026-12-14');
    expect(sealer.open(entry.phoneSealed, entry.phoneKey)).toBe(PHONE);
    expect(JSON.stringify(logged.mock.calls)).not.toContain('9812345678');
    logged.mockRestore();
  });

  it('answers a leave the same whether or not the number was listed', async () => {
    const { store, service } = make();
    expect(await service.leave({ phone: PHONE, ip: '49.36.1.2' })).toEqual({ state: 'left' });
    expect(store.leave).toHaveBeenCalledWith(sealer.find(PHONE));
    expect(store.takeLeave).toHaveBeenCalledWith(expect.any(String), expect.any(String), WAITLIST_LEAVES_PER_ADDRESS);
    expect(store.take).not.toHaveBeenCalled();
  });

  it("warns in the log as the day's joins run out", async () => {
    const warned = vi.spyOn(log, 'warn');
    for (const all of [39, 40, 49, 50]) await make({ take: { ok: true, all } }).service.join(join);
    expect(warned.mock.calls.filter((c) => c[0] === 'WAITLIST_FILLING').map((c) => (c[2] as { used: number }).used)).toEqual([40, 50]);
    warned.mockRestore();
  });

  it('is off, and touches nothing, until it is switched on and has its key', async () => {
    for (const over of [{ enabled: false }, { sealed: false }]) {
      const { store, service } = make(over);
      expect((await fail(service.join(join)))?.code).toBe('DEPENDENCY_UNAVAILABLE');
      expect((await fail(service.leave({ phone: PHONE, ip: '1.2.3.4' })))?.code).toBe('DEPENDENCY_UNAVAILABLE');
      expect(store.take).not.toHaveBeenCalled();
    }
  });

  it('refuses a specialty the catalogue does not have, before counting', async () => {
    const { store, service } = make();
    expect((await fail(service.join({ ...join, specialtyId: 'astrology' })))?.code).toBe('VALIDATION_FAILED');
    expect(store.take).not.toHaveBeenCalled();
  });

  it('keeps nothing without an address, or once a share is used, and says when to come back', async () => {
    const noIp = make();
    expect((await fail(noIp.service.join({ ...join, ip: undefined })))?.code).toBe('RATE_LIMITED');
    expect(noIp.store.join).not.toHaveBeenCalled();
    for (const cap of ['address', 'all'] as const) {
      const { store, service } = make({ take: { ok: false, cap } });
      const e = await fail(service.join(join, new Date('2027-01-10T18:29:00Z')));
      expect([e?.code, e?.details?.cap, e?.details?.retryAfterSeconds]).toEqual(['RATE_LIMITED', cap === 'all' ? 'shared' : 'visitor', 60]);
      expect(store.join).not.toHaveBeenCalled();
    }
  });

  it("counts an address under a key that is the day's own and holds no address", () => {
    const a = addressKey(SECRET, '2027-01-10', '49.36.1.2');
    expect(a).not.toBe(addressKey(SECRET, '2027-01-11', '49.36.1.2'));
    expect(a).not.toContain('49.36');
    expect(addressKey(SECRET, '2027-01-10', '2401:4900:1c00:aaaa::1')).toBe(addressKey(SECRET, '2027-01-10', '2401:4900:1c00:bbbb::2'));
  });
});
