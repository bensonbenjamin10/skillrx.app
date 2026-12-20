import { createHmac, timingSafeEqual } from 'node:crypto';
import type { WhatsAppInbound, WhatsAppPort, WhatsAppResult, WhatsAppStatus } from '../../modules/messaging';
import { log } from '../../platform/log';

/**
 * WhatsApp through Twilio's Messages API (fetch, no SDK), sending the approved reminder template by its Content SID:
 * POST /2010-04-01/Accounts/{AccountSid}/Messages.json with To=whatsapp:+E164, From=whatsapp:+E164 (or a Messaging
 * Service SID, MG…), ContentSid=HX…, ContentVariables={"1": ..., "2": ...}.
 * https://www.twilio.com/docs/content/content-api-resources · errors: https://www.twilio.com/docs/api/errors
 * A 201 means Twilio queued it; a number not on WhatsApp fails later (63003), reported by status callback only.
 * Status callbacks (R1-211 part 2): when a callback address is configured, each message asks Twilio to post its status
 * there; a callback is believed only when its X-Twilio-Signature matches (HMAC-SHA1 with the auth token over the
 * address and the sorted form fields: https://www.twilio.com/docs/usage/webhooks/webhooks-security).
 */
const BASE = 'https://api.twilio.com/2010-04-01/Accounts';
const TIMEOUT_MS = 8000;

/** The number is not one Twilio can message: invalid, not a mobile, not a valid WhatsApp recipient. */
const INVALID_NUMBER = new Set([21211, 21614, 63024]);
/** The doctor replied STOP to our sender and Twilio holds her opt-out until she replies START (21610). */
const OPTED_OUT = new Set([21610]);
/**
 * Meta withheld it as marketing the recipient gets no more of (63049) or under its per-user marketing limits (63050).
 * Not her STOP. If the reminder template was ever re-categorised from Utility to Marketing, this is how it shows.
 */
const HELD_BY_META = new Set([63049, 63050]);
/** Throttled: the account's API limit, WhatsApp's rate limit, or the sender's per-recipient limit. */
const RATE_LIMITED = new Set([20429, 63018, 14107, 63038]);
/** A status callback's failure: the number is not on WhatsApp or cannot receive (63003, 30005, 30006). */
const UNDELIVERABLE = new Set([63003, 30005, 30006]);
/** A status callback's failure worth another day: the handset was unreachable, or an unknown carrier error. */
const UNREACHABLE = new Set([30003, 30008]);

export interface TwilioWhatsAppConfig {
  accountSid: string;
  authToken: string;
  /** `whatsapp:+14155238886`, `+14155238886`, or a Messaging Service SID (`MG…`). */
  from: string;
  /** The approved reminder template's Content SID (`HX…`). */
  contentSid: string;
  /** The public address Twilio posts each message's status to; without it no status is asked for or believed. */
  statusCallback?: string;
  /**
   * The public address set as the sender's incoming-message webhook in Twilio (STOP and START replies, R1-212); without
   * it no incoming message is believed.
   */
  inboundUrl?: string;
}

export class TwilioWhatsAppAdapter implements WhatsAppPort {
  private readonly auth: string;
  constructor(
    private readonly cfg: TwilioWhatsAppConfig,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {
    this.auth = `Basic ${Buffer.from(`${cfg.accountSid}:${cfg.authToken}`).toString('base64')}`;
  }

  private sender(): Record<string, string> {
    const f = this.cfg.from.trim();
    if (/^MG[0-9a-fA-F]{32}$/.test(f)) return { MessagingServiceSid: f };
    return { From: f.startsWith('whatsapp:') ? f : `whatsapp:${f}` };
  }

  async sendReminder(phone: string, variables: Readonly<Record<string, string>>): Promise<WhatsAppResult> {
    const form: Record<string, string> = { To: `whatsapp:${phone}`, ...this.sender(), ContentSid: this.cfg.contentSid, ContentVariables: JSON.stringify(variables) };
    if (this.cfg.statusCallback) form.StatusCallback = this.cfg.statusCallback;
    try {
      const res = await this.fetchImpl(`${BASE}/${encodeURIComponent(this.cfg.accountSid)}/Messages.json`, {
        method: 'POST',
        headers: { authorization: this.auth, 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(form).toString(),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      const body = (await res.json().catch(() => ({}))) as { code?: number; sid?: string };
      if (res.status === 200 || res.status === 201) return typeof body.sid === 'string' ? { ok: true, id: body.sid } : { ok: true };
      const code = body.code ?? 0;
      log.warn('TWILIO_WHATSAPP_SEND_FAILED', 'whatsapp reminder refused', { twilioCode: code, status: res.status });
      if (INVALID_NUMBER.has(code)) return { ok: false, code: 'WHATSAPP_INVALID_NUMBER' };
      if (OPTED_OUT.has(code)) return { ok: false, code: 'WHATSAPP_OPTED_OUT' };
      if (HELD_BY_META.has(code)) return { ok: false, code: 'WHATSAPP_HELD_BY_META' };
      if (RATE_LIMITED.has(code) || res.status === 429) return { ok: false, code: 'WHATSAPP_RATE_LIMITED' };
      if (res.status >= 500) return { ok: false, code: 'WHATSAPP_UNAVAILABLE' };
      // Bad credentials, an unknown sender or template, variables the template does not take (63030: a parameter the
      // channel does not support): our setup.
      return { ok: false, code: 'WHATSAPP_REFUSED' };
    } catch (e) {
      log.warn('TWILIO_WHATSAPP_UNREACHABLE', 'twilio messages unreachable', { error: e instanceof Error ? e.name : 'unknown' });
      return { ok: false, code: 'WHATSAPP_UNAVAILABLE' };
    }
  }

  readStatus(params: Readonly<Record<string, string>>, signature: string | undefined): WhatsAppStatus | null {
    const url = this.cfg.statusCallback;
    if (!url || !signature || !this.signedByTwilio(url, params, signature)) return null;
    if (params.AccountSid !== this.cfg.accountSid || !params.MessageSid) return null;
    const status = params.MessageStatus;
    if (status === 'delivered' || status === 'read') return { id: params.MessageSid, outcome: 'DELIVERED' };
    if (status !== 'failed' && status !== 'undelivered') return { id: params.MessageSid, outcome: null };
    const code = Number(params.ErrorCode ?? 0);
    if (INVALID_NUMBER.has(code) || UNDELIVERABLE.has(code)) return { id: params.MessageSid, outcome: 'WHATSAPP_INVALID_NUMBER' };
    if (OPTED_OUT.has(code)) return { id: params.MessageSid, outcome: 'WHATSAPP_OPTED_OUT' };
    if (HELD_BY_META.has(code)) return { id: params.MessageSid, outcome: 'WHATSAPP_HELD_BY_META' };
    if (RATE_LIMITED.has(code)) return { id: params.MessageSid, outcome: 'WHATSAPP_RATE_LIMITED' };
    if (UNREACHABLE.has(code)) return { id: params.MessageSid, outcome: 'WHATSAPP_UNAVAILABLE' };
    return { id: params.MessageSid, outcome: 'WHATSAPP_REFUSED' };
  }

  readInbound(params: Readonly<Record<string, string>>, signature: string | undefined): WhatsAppInbound | null {
    const url = this.cfg.inboundUrl;
    if (!url || !signature || !this.signedByTwilio(url, params, signature)) return null;
    if (params.AccountSid !== this.cfg.accountSid) return null;
    const from = (params.From ?? '').replace(/^whatsapp:/, '');
    // Twilio's opt-out management names the keyword it matched (`OptOutType`): that wins over our own reading of Body.
    const optOut = params.OptOutType === 'STOP' || params.OptOutType === 'START' ? params.OptOutType : null;
    return { from: /^\+[1-9]\d{6,14}$/.test(from) ? from : null, text: optOut ?? params.Body ?? '' };
  }

  private signedByTwilio(url: string, params: Readonly<Record<string, string>>, signature: string): boolean {
    const want = Buffer.from(twilioSignature(this.cfg.authToken, url, params), 'base64');
    const got = Buffer.from(signature, 'base64');
    return got.length === want.length && timingSafeEqual(got, want);
  }
}

/** Twilio's request signature: base64 HMAC-SHA1, keyed by the auth token, over the address and each field (sorted) as name then value. */
export function twilioSignature(authToken: string, url: string, params: Readonly<Record<string, string>>): string {
  const data = url + Object.keys(params).sort().map((k) => k + params[k]).join('');
  return createHmac('sha1', authToken).update(data, 'utf8').digest('base64');
}
