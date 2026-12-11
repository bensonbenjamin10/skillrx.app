import type { CodeChannel } from '@skillrx/contracts';
import type { CheckOutcome, StartOutcome, VerificationPort } from '../../modules/identity';
import { log } from '../../platform/log';

const TTL_MS = 10 * 60_000;
const MAX_TRIES = 5;

/**
 * Local only (env.ts refuses staging and production without Twilio). Sends nothing; accepts one fixed code (000000 locally) for a number
 * that asked for one in the last 10 minutes, with the same expiry and try limit as Twilio Verify, so the app sees the
 * same behaviour. The code itself is never logged.
 */
export class DevVerificationAdapter implements VerificationPort {
  private readonly pending = new Map<string, { until: number; tries: number }>();
  constructor(
    private readonly code: string,
    private readonly now: () => number = Date.now,
  ) {}

  async start(phone: string, channel: CodeChannel): Promise<StartOutcome> {
    this.pending.set(phone, { until: this.now() + TTL_MS, tries: 0 });
    log.warn('DEV_CODE_SENDER', `dev sender: no ${channel} message sent; use the local dev code 000000`);
    return { ok: true };
  }

  async check(phone: string, code: string): Promise<CheckOutcome> {
    const p = this.pending.get(phone);
    if (!p || p.until <= this.now() || p.tries >= MAX_TRIES) {
      this.pending.delete(phone);
      return 'expired';
    }
    if (code !== this.code) {
      p.tries += 1;
      return 'wrong';
    }
    this.pending.delete(phone);
    return 'approved';
  }
}
