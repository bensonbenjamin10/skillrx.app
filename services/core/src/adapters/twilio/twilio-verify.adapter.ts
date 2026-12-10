import type { CodeChannel } from '@skillrx/contracts';
import type { CheckOutcome, StartOutcome, VerificationPort } from '../../modules/identity';
import { log } from '../../platform/log';

/**
 * Twilio Verify over its REST API (fetch, no SDK). Twilio makes, sends and checks the code; we never see it.
 * Twilio error codes: https://www.twilio.com/docs/api/errors
 */
const BASE = 'https://verify.twilio.com/v2/Services';
const TIMEOUT_MS = 8000;

/**
 * WhatsApp is not set up on the Verify service. These are the only synchronous signs: a number with no WhatsApp
 * still gets 201 pending, which is why the service sends a quick resend by SMS.
 */
const CHANNEL_UNAVAILABLE = new Set([60223, 68008]);
/** The number cannot get codes: invalid, landline for SMS, blocked prefix, country not enabled. */
const INVALID_PHONE = new Set([60200, 60205, 21211, 21614, 60410, 60605]);
/** Verify's own per-number limits. (20429, the account-wide API throttle, is `unavailable`: retry soon.) */
const RATE_LIMITED = new Set([60203, 60212]);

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
    if (res.kind === 'down') return { ok: false, reason: res.timedOut ? 'unknown' : 'unavailable' };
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
    if (res.status === 200) {
      if (res.body.status === 'approved') return 'approved';
      if (res.body.status === 'pending') return 'wrong';
      return 'expired'; // canceled, expired, max_attempts_reached, failed: this verification is over.
    }
    // 20404: no pending verification (expired, already used, or locked after too many tries). 60202: too many tries.
    if (res.status === 404 || res.body.code === 20404 || res.body.code === 60202) return 'expired';
    log.warn('TWILIO_VERIFY_CHECK_FAILED', 'verify check failed', { twilioCode: res.body.code ?? 0, status: res.status });
    return 'unavailable';
  }

  private async post(
    path: 'Verifications' | 'VerificationCheck',
    form: Record<string, string>,
  ): Promise<{ kind: 'ok'; status: number; body: { code?: number; status?: string } } | { kind: 'down'; timedOut: boolean }> {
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
      return { kind: 'down', timedOut: e instanceof Error && e.name === 'TimeoutError' };
    }
  }
}
