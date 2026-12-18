import { describe, expect, it } from 'vitest';
import type { ReceiptOutcome } from '../domain/delivery';
import type { Deliveries, DeliveryChannel, WaitingPush } from '../repository/deliveries';
import type { PushDevices } from '../repository/devices';
import type { PushPort, PushReceipt, WhatsAppPort, WhatsAppStatus } from './channels';
import { DeliveryReceiptsService, RECEIPT_AFTER_MS, RECEIPT_KEPT_MS, SWEEP_EVERY_MS, WHATSAPP_STATUS_KEPT_MS } from './receipts.service';

const now = new Date('2026-12-19T06:00:00Z');
type Open = { providerId: string; token: string | null };
const fakes = (pages: Open[][], receipts: Record<string, PushReceipt>, unreachable = false) => {
  const calls: {
    openPush: Array<[Date, Date, number, string | undefined]>;
    settled: Array<[DeliveryChannel, Array<{ providerId: string; outcome: ReceiptOutcome }>]>;
    expired: Array<[DeliveryChannel, Date]>;
    pruned?: Date;
    asked: string[][];
    removed: Array<{ token: string; sentAt: Date }>;
    early: string[];
  } = { openPush: [], settled: [], expired: [], asked: [], removed: [], early: [] };
  const sentAt = new Date(now.getTime() - 60 * 60_000);
  const deliveries = {
    openPush: (from: Date, to: Date, limit: number, after?: WaitingPush) => {
      calls.openPush.push([from, to, limit, after?.id]);
      return Promise.resolve((pages[calls.openPush.length - 1] ?? []).map((o) => ({ ...o, id: `id-${o.providerId}`, sentAt })));
    },
    settle: (c: DeliveryChannel, items: Array<{ providerId: string; outcome: ReceiptOutcome }>) => (calls.settled.push([c, [...items]]), Promise.resolve(c === 'whatsapp' && items[0]?.providerId === 'SM-early' ? 0 : items.length)),
    keepEarly: (_c: DeliveryChannel, id: string) => (calls.early.push(id), Promise.resolve(true)),
    expire: (c: DeliveryChannel, before: Date) => (calls.expired.push([c, before]), Promise.resolve(0)),
    prune: (before: Date) => ((calls.pruned = before), Promise.resolve(0)),
  } as unknown as Deliveries;
  const devices = { removeStale: (t: Array<{ token: string; sentAt: Date }>) => (calls.removed.push(...t), Promise.resolve(t.length)) } as unknown as PushDevices;
  const push: PushPort = {
    send: () => Promise.reject(new Error('unused')),
    receipts: (ids) => (calls.asked.push([...ids]), Promise.resolve(unreachable ? new Map() : new Map(ids.flatMap((i) => (receipts[i] ? [[i, receipts[i]!] as const] : []))))),
  };
  return { deliveries, devices, push, calls, sentAt };
};

describe('DeliveryReceiptsService', () => {
  it('reads receipts for tickets 15 minutes to 24 hours old, settles them, deletes dead tokens not seen since, expires and prunes', async () => {
    const f = fakes([[{ providerId: 'a', token: 'ta' }, { providerId: 'b', token: 'tb' }, { providerId: 'c', token: 'tc' }]], {
      a: { ok: true },
      b: { ok: false, code: 'DEVICE_NOT_REGISTERED' },
    });
    await new DeliveryReceiptsService(f.deliveries, f.devices, f.push, null).sweep(now);
    expect(f.calls.openPush).toEqual([[new Date(now.getTime() - RECEIPT_KEPT_MS), new Date(now.getTime() - RECEIPT_AFTER_MS), 3000, undefined]]);
    expect(f.calls.asked).toEqual([['a', 'b', 'c']]);
    expect(f.calls.settled).toEqual([['push', [{ providerId: 'a', outcome: 'DELIVERED' }, { providerId: 'b', outcome: 'DEVICE_NOT_REGISTERED' }]]]);
    expect(f.calls.removed).toEqual([{ token: 'tb', sentAt: f.sentAt }]);
    expect(f.calls.expired).toEqual([['push', new Date(now.getTime() - RECEIPT_KEPT_MS)], ['whatsapp', new Date(now.getTime() - WHATSAPP_STATUS_KEPT_MS)]]);
    expect(f.calls.pruned).toEqual(new Date(now.getTime() - 30 * 24 * 3600_000));
  });
  it('reads page after page (at most 3) while pages come back full, each after the last', async () => {
    const page = (p: string) => Array.from({ length: 3000 }, (_, i) => ({ providerId: `${p}${i}`, token: null }));
    const f = fakes([page('x'), page('y'), page('z'), page('w')], {});
    await new DeliveryReceiptsService(f.deliveries, f.devices, f.push, null).sweep(now);
    expect(f.calls.openPush.map((c) => c[3])).toEqual([undefined, 'id-x2999', 'id-y2999']);
  });
  it('Expo unreachable: nothing settles; the tickets wait for the next sweep or expire', async () => {
    const f = fakes([[{ providerId: 'a', token: 'ta' }]], {}, true);
    await new DeliveryReceiptsService(f.deliveries, f.devices, f.push, null).sweep(now);
    expect(f.calls.settled).toEqual([['push', []]]);
    expect(f.calls.removed).toEqual([]);
    expect(f.calls.expired.map((e) => e[0])).toEqual(['push', 'whatsapp']);
  });
  it('reads at most every 5 minutes, and asks nothing when no ticket waits', async () => {
    const f = fakes([], {});
    const s = new DeliveryReceiptsService(f.deliveries, f.devices, f.push, null);
    await s.sweep(now);
    await s.sweep(new Date(now.getTime() + SWEEP_EVERY_MS - 1));
    expect(f.calls.openPush).toHaveLength(1);
    await s.sweep(new Date(now.getTime() + SWEEP_EVERY_MS));
    expect(f.calls.openPush).toHaveLength(2);
    expect(f.calls.asked).toEqual([]);
  });
  it('a signed WhatsApp status settles its message; a status not yet final settles nothing; unsigned is refused', async () => {
    const f = fakes([], {});
    let next: WhatsAppStatus | null = { id: 'SM1', outcome: 'DELIVERED' };
    const wa: WhatsAppPort = { sendReminder: () => Promise.reject(new Error('unused')), readStatus: () => next, readInbound: () => null };
    const s = new DeliveryReceiptsService(f.deliveries, f.devices, f.push, wa);
    await s.whatsappStatus({}, 'sig', now);
    next = { id: 'SM1', outcome: null };
    await s.whatsappStatus({}, 'sig', now);
    expect(f.calls.settled).toEqual([['whatsapp', [{ providerId: 'SM1', outcome: 'DELIVERED' }]]]);
    expect(f.calls.early).toEqual([]);
    // A final status for a message not recorded yet is kept for it.
    next = { id: 'SM-early', outcome: 'WHATSAPP_INVALID_NUMBER' };
    await s.whatsappStatus({}, 'sig', now);
    expect(f.calls.early).toEqual(['SM-early']);
    next = null;
    await expect(s.whatsappStatus({}, undefined, now)).rejects.toMatchObject({ code: 'UNAUTHENTICATED' });
    await expect(new DeliveryReceiptsService(f.deliveries, f.devices, f.push, null).whatsappStatus({}, 'sig', now)).rejects.toMatchObject({ code: 'UNAUTHENTICATED' });
  });
});
