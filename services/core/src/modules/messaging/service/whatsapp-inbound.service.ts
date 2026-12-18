import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { WHATSAPP_REPLIES, type WhatsAppReplies } from '../../../platform/whatsapp-replies';
import { WHATSAPP, type WhatsAppPort } from './channels';

/** WhatsApp's own opt-out and opt-in words (Twilio honours the same list). Anything else she writes is not read. */
const STOP_WORDS = new Set(['STOP', 'STOPALL', 'UNSUBSCRIBE', 'CANCEL', 'END', 'QUIT', 'STOP PROMOTIONS']);
const START_WORDS = new Set(['START', 'UNSTOP']);

export type ReplyKind = 'stop' | 'start' | null;

/**
 * STOP, START or neither, from what she typed: one word (or WhatsApp's "Stop promotions" button), any case, stray
 * spaces and full stops ignored.
 */
export function replyKind(text: string): ReplyKind {
  const word = text.trim().replace(/[.!]+$/, '').replace(/\s+/g, ' ').toUpperCase();
  if (STOP_WORDS.has(word)) return 'stop';
  if (START_WORDS.has(word)) return 'start';
  return null;
}

/**
 * A message a doctor sent to our WhatsApp sender (R1-212). Only STOP and START are acted on; the reply goes through
 * the WHATSAPP_REPLIES port, which the composition root binds to engagement. UNAUTHENTICATED when the provider did
 * not sign it.
 */
@Injectable()
export class WhatsAppInboundService {
  constructor(
    @Inject(WHATSAPP) private readonly whatsappPort: WhatsAppPort | null,
    @Inject(WHATSAPP_REPLIES) private readonly replies: WhatsAppReplies,
  ) {}

  async receive(params: Readonly<Record<string, string>>, signature: string | undefined, now = new Date()): Promise<void> {
    const message = this.whatsappPort?.readInbound(params, signature) ?? null;
    if (!message) throw new AppError('UNAUTHENTICATED', 'Signature did not match.');
    const kind = replyKind(message.text);
    // Answered 204 either way, so the provider does not retry what we will never act on.
    if (!message.from) return log.info('MESSAGING_INBOUND_IGNORED', 'a WhatsApp message from a sender that is not a phone number');
    if (kind === 'stop') await this.replies.stop(message.from, now);
    else if (kind === 'start') await this.replies.start(message.from, now);
    else log.info('MESSAGING_INBOUND_IGNORED', 'a WhatsApp message that is not STOP or START');
  }
}
