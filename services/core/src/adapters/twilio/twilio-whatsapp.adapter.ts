import type { WhatsAppPort, WhatsAppResult } from '../../modules/messaging';
import { log } from '../../platform/log';

/**
 * WhatsApp through Twilio's Messages API (fetch, no SDK), sending the approved reminder template by its Content SID:
 * POST /2010-04-01/Accounts/{AccountSid}/Messages.json with To=whatsapp:+E164, From=whatsapp:+E164 (or a Messaging
 * Service SID, MG…), ContentSid=HX…, ContentVariables={"1": ..., "2": ...}.
 * https://www.twilio.com/docs/content/content-api-resources · errors: https://www.twilio.com/docs/api/errors
 * A 201 means Twilio queued it; a number not on WhatsApp fails later (63003), reported by status callback only.
 */
const BASE = 'https://api.twilio.com/2010-04-01/Accounts';
const TIMEOUT_MS = 8000;

/** The number is not one Twilio can message: invalid, not a mobile, not a valid WhatsApp recipient. */
const INVALID_NUMBER = new Set([21211, 21614, 63024]);
/**
 * The doctor cannot be sent this message: they replied STOP (21610), or Meta withheld it as marketing the recipient
 * gets no more of (63049) or as part of its per-user marketing limits (63050). If the reminder template was ever
 * re-categorised from Utility to Marketing, these are how it shows (messaging.md).
 */
const OPTED_OUT = new Set([21610, 63049, 63050]);
/** Throttled: the account's API limit, WhatsApp's rate limit, or the sender's per-recipient limit. */
const RATE_LIMITED = new Set([20429, 63018, 14107, 63038]);

export interface TwilioWhatsAppConfig {
  accountSid: string;
  authToken: string;
  /** `whatsapp:+14155238886`, `+14155238886`, or a Messaging Service SID (`MG…`). */
  from: string;
  /** The approved reminder template's Content SID (`HX…`). */
  contentSid: string;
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
    const form = { To: `whatsapp:${phone}`, ...this.sender(), ContentSid: this.cfg.contentSid, ContentVariables: JSON.stringify(variables) };
    try {
      const res = await this.fetchImpl(`${BASE}/${encodeURIComponent(this.cfg.accountSid)}/Messages.json`, {
        method: 'POST',
        headers: { authorization: this.auth, 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(form).toString(),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (res.status === 200 || res.status === 201) return { ok: true };
      const body = (await res.json().catch(() => ({}))) as { code?: number };
      const code = body.code ?? 0;
      log.warn('TWILIO_WHATSAPP_SEND_FAILED', 'whatsapp reminder refused', { twilioCode: code, status: res.status });
      if (INVALID_NUMBER.has(code)) return { ok: false, code: 'WHATSAPP_INVALID_NUMBER' };
      if (OPTED_OUT.has(code)) return { ok: false, code: 'WHATSAPP_OPTED_OUT' };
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
}
