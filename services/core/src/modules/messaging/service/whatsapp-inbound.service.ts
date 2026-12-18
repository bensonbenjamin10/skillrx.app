import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { WHATSAPP_REPLIES, type WhatsAppReplies } from '../../../platform/whatsapp-replies';
import { WHATSAPP, type WhatsAppPort } from './channels';

/** WhatsApp's own opt-out and opt-in words (Twilio honours the same list). Anything else she writes is not read. */
const STOP_WORDS = new Set(['STOP', 'STOPALL', 'UNSUBSCRIBE', 'CANCEL', 'END', 'QUIT']);
const START_WORDS = new Set(['START', 'UNSTOP']);

export type ReplyKind = 'stop' | 'start' | null;

/** STOP, START or neither, from what she typed: one word, any case, stray spaces and full stops ignored. */
export function replyKind(text: string): ReplyKind {
  const word = text.trim().replace(/[.!]+$/, '').toUpperCase();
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
    if (kind === 'stop') await this.replies.stop(message.from, now);
    else if (kind === 'start') await this.replies.start(message.from, now);
    else log.info('MESSAGING_INBOUND_IGNORED', 'a WhatsApp message that is not STOP or START');
  }
}
