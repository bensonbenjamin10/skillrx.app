import { describe, expect, it } from 'vitest';
import type { WhatsAppReplies } from '../../../platform/whatsapp-replies';
import type { WhatsAppPort } from './channels';
import { replyKind, WhatsAppInboundService } from './whatsapp-inbound.service';

const port = (msg: { from: string | null; text: string } | null): WhatsAppPort => ({
  sendReminder: () => Promise.reject(new Error('unused')),
  readStatus: () => null,
  readInbound: () => msg,
});
const replies = () => {
  const calls: string[] = [];
  const r: WhatsAppReplies = { stop: async (p) => void calls.push(`stop ${p}`), start: async (p) => void calls.push(`start ${p}`) };
  return { r, calls };
};

describe('replyKind', () => {
  it('knows WhatsApp’s opt-out and opt-in words in any case, with stray spaces and a full stop', () => {
    for (const w of ['STOP', 'stop', ' Stop. ', 'STOPALL', 'unsubscribe', 'Cancel', 'END', 'quit!', 'Stop promotions', 'stop  PROMOTIONS']) expect(replyKind(w)).toBe('stop');
    for (const w of ['START', 'start', 'Unstop']) expect(replyKind(w)).toBe('start');
    for (const w of ['', 'please stop', 'stop it', 'thanks', 'STARTED']) expect(replyKind(w)).toBeNull();
  });
});

describe('WhatsAppInboundService', () => {
  it('passes STOP and START on with her number, and ignores anything else', async () => {
    const { r, calls } = replies();
    await new WhatsAppInboundService(port({ from: '+919800000001', text: 'stop' }), r).receive({}, 'sig');
    await new WhatsAppInboundService(port({ from: '+919800000001', text: 'START' }), r).receive({}, 'sig');
    await new WhatsAppInboundService(port({ from: '+919800000001', text: 'what time is it' }), r).receive({}, 'sig');
    await new WhatsAppInboundService(port({ from: null, text: 'STOP' }), r).receive({}, 'sig');
    expect(calls).toEqual(['stop +919800000001', 'start +919800000001']);
  });
  it('is UNAUTHENTICATED when unsigned, or when WhatsApp is not configured', async () => {
    const { r, calls } = replies();
    await expect(new WhatsAppInboundService(port(null), r).receive({}, undefined)).rejects.toMatchObject({ code: 'UNAUTHENTICATED' });
    await expect(new WhatsAppInboundService(null, r).receive({}, 'sig')).rejects.toMatchObject({ code: 'UNAUTHENTICATED' });
    expect(calls).toEqual([]);
  });
});
