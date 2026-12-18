import { describe, expect, it } from 'vitest';
import type { DeliveryReceiptsService } from '../../messaging';
import type { MessageLog } from '../repository/message-log';
import { ReceiptStamps } from './receipt-stamps.service';
import type { WhatsAppRepliesService } from './whatsapp-replies.service';

describe('ReceiptStamps', () => {
  it('stamps what was settled, marks a WhatsApp opt-out (21610) as her STOP, and hands the rows back', async () => {
    const stamped: unknown[] = [];
    const reported: string[][] = [];
    const optedOut: string[][] = [];
    const receipts = {
      sweep: async () => undefined,
      settled: async () => [
        { id: 'd1', channel: 'whatsapp', ref: 'm1', doctorId: 'doc-a', outcome: 'WHATSAPP_OPTED_OUT' },
        { id: 'd2', channel: 'whatsapp', ref: 'm2', doctorId: 'doc-b', outcome: 'WHATSAPP_HELD_BY_META' },
        { id: 'd3', channel: 'push', ref: 'm3', doctorId: 'doc-c', outcome: 'DELIVERED' },
        { id: 'd4', channel: 'whatsapp', ref: 'm4', doctorId: null, outcome: 'WHATSAPP_OPTED_OUT' },
      ],
      markReported: async (ids: string[]) => void reported.push(ids),
    } as unknown as DeliveryReceiptsService;
    const messages = { stampReceipts: async (items: unknown[]) => void stamped.push(...items) } as unknown as MessageLog;
    const replies = { optedOut: async (ids: string[]) => void optedOut.push([...ids]) } as unknown as WhatsAppRepliesService;
    expect(await new ReceiptStamps(messages, receipts, replies).sweep(new Date())).toBe(4);
    expect(stamped).toHaveLength(4);
    expect(optedOut).toEqual([['doc-a']]);
    expect(reported).toEqual([['d1', 'd2', 'd3', 'd4']]);
  });
});
