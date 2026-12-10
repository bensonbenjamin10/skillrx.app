import type { CodeChannel } from '@skillrx/contracts';
import type { CheckOutcome, StartOutcome, VerificationPort } from '../../modules/identity';
import { log } from '../../platform/log';

/**
 * Twilio Verify over its REST API (fetch, no SDK). Twilio makes, sends and checks the code; we never see it.
 * Twilio error codes: https://www.twilio.com/docs/api/errors
 */
const BASE = 'https://verify.twilio.com/v2/Services';
const TIMEOUT_MS = 8000;

/** The channel cannot reach this number: no WhatsApp on it, WhatsApp not set up on the service, landline for SMS. */
const CHANNEL_UNAVAILABLE = new Set([60205, 60223, 68008, 63003, 63024]);
const INVALID_PHONE = new Set([60200, 21211, 21614, 60410, 60605]);
const RATE_LIMITED = new Set([60203, 60212, 20429]);

export interface TwilioVerifyConfig {
  accountSid: string;
  authToken: string;
  serviceSid: string;
}

export class TwilioVerifyAdapter implements VerificationPort {
  private readonly auth: string;
  constructor(
    private readonly cfg: TwilioVerifyConfig,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {
    this.auth = `Basic ${Buffer.from(`${cfg.accountSid}:${cfg.authToken}`).toString('base64')}`;
  }

  async start(phone: string, channel: CodeChannel): Promise<StartOutcome> {
    const res = await this.post('Verifications', { To: phone, Channel: channel });
    if (res.kind === 'down') return { ok: false, reason: 'unavailable' };
    if (res.status === 200 || res.status === 201) return { ok: true };
    const code = res.body.code ?? 0;
    log.warn('TWILIO_VERIFY_START_FAILED', `verify start failed (${channel})`, { twilioCode: code, status: res.status });
    if (CHANNEL_UNAVAILABLE.has(code)) return { ok: false, reason: 'channel_unavailable' };
    if (INVALID_PHONE.has(code)) return { ok: false, reason: 'invalid_phone' };
    if (RATE_LIMITED.has(code)) return { ok: false, reason: 'rate_limited' };
    return { ok: false, reason: 'unavailable' };
  }

  async check(phone: string, code: string): Promise<CheckOutcome> {
    const res = await this.post('VerificationCheck', { To: phone, Code: code });
    if (res.kind === 'down') return 'unavailable';
    if (res.status === 200) return res.body.status === 'approved' ? 'approved' : 'wrong';
    // 20404: no pending verification (expired, already used, or locked after too many tries). 60202: too many tries.
    if (res.status === 404 || res.body.code === 20404 || res.body.code === 60202) return 'expired';
    log.warn('TWILIO_VERIFY_CHECK_FAILED', 'verify check failed', { twilioCode: res.body.code ?? 0, status: res.status });
    return 'unavailable';
  }

  private async post(
    path: 'Verifications' | 'VerificationCheck',
    form: Record<string, string>,
  ): Promise<{ kind: 'ok'; status: number; body: { code?: number; status?: string } } | { kind: 'down' }> {
    try {
      const res = await this.fetchImpl(`${BASE}/${encodeURIComponent(this.cfg.serviceSid)}/${path}`, {
        method: 'POST',
        headers: { authorization: this.auth, 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(form).toString(),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      const body = (await res.json().catch(() => ({}))) as { code?: number; status?: string };
      return { kind: 'ok', status: res.status, body };
    } catch (e) {
      // Never log the raw error: it can carry the URL. The name is enough (TimeoutError, TypeError).
      log.warn('TWILIO_VERIFY_UNREACHABLE', `verify ${path} unreachable`, { error: e instanceof Error ? e.name : 'unknown' });
      return { kind: 'down' };
    }
  }
}
