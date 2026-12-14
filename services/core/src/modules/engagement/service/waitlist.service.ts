import { createHmac } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { indiaToday, type WaitlistJoinBody, type WaitlistLeaveBody, type WaitlistResponse } from '@skillrx/contracts';
import { ENV, type Env } from '../../../config/env';
import { AppError } from '../../../platform/errors';
import { ipKey } from '../../../platform/ip-key';
import { log } from '../../../platform/log';
import { CatalogueService } from '../../curriculum';
import { keepCutoffs, nearlyFull, secondsToNextIndiaDay, WAITLIST_LEAVES_PER_ADDRESS, WAITLIST_PER_ADDRESS } from '../domain/waitlist';
import { WAITLIST_STORE, type WaitlistStore } from '../repository/waitlist';
import type { PhoneEraser } from '../../../platform/erasure';
import { PHONE_SEALER, type PhoneSealer } from './phone-sealer';

/**
 * The key an address is counted under on a day: a keyed hash under the server's JWT_SECRET and the day (as the demo's
 * counts), so days cannot be linked and nothing stored is an address.
 */
export function addressKey(secret: string, day: string, ip: string): string {
  const ofDay = createHmac('sha256', secret).update(`waitlist|${day}`).digest();
  return createHmac('sha256', ofDay).update(ipKey(ip)).digest('hex');
}

const off = () => new AppError('DEPENDENCY_UNAVAILABLE', 'This list is not open yet.');

/**
 * "Tell me when it opens" (ADR-0022; docs/domains/engagement.md, "The website's waitlist"). A visitor on the public
 * website leaves an Indian mobile number for a specialty whose notes are not live; the number is kept sealed, found by
 * a keyed hash, and nothing else about the visitor is kept. Every answer is the same whether the number was new,
 * already there or (leaving) never there. The site's key is checked by the route's guard before this runs. The one
 * message, when a specialty opens, is a later item (it needs an approved WhatsApp template).
 */
@Injectable()
export class WaitlistService implements PhoneEraser {
  readonly context = 'engagement';

  constructor(
    @Inject(WAITLIST_STORE) private readonly store: WaitlistStore,
    @Inject(PHONE_SEALER) private readonly sealer: PhoneSealer | null,
    @Inject(CatalogueService) private readonly catalogue: CatalogueService,
    @Inject(ENV) private readonly env: Pick<Env, 'JWT_SECRET' | 'WAITLIST_ENABLED' | 'WAITLIST_PER_DAY'>,
  ) {}

  async join(body: WaitlistJoinBody, now = new Date()): Promise<WaitlistResponse> {
    const sealer = this.open();
    if (!this.catalogue.specialty(body.specialtyId)) throw new AppError('VALIDATION_FAILED', 'SkillRx has no such specialty.', [{ path: 'specialtyId', message: 'not in the catalogue' }]);
    await this.count(body.ip, now, 'join');
    await this.store.join({ phoneKey: sealer.find(body.phone), phoneSealed: sealer.seal(body.phone), specialtyId: body.specialtyId, consentVersion: body.consentVersion }, now);
    log.info('WAITLIST_JOINED', 'a number was put on a waitlist (or was on it already)', { specialtyId: body.specialtyId });
    return { state: 'listed' };
  }

  async leave(body: WaitlistLeaveBody, now = new Date()): Promise<WaitlistResponse> {
    const sealer = this.open();
    await this.count(body.ip, now, 'leave');
    const rows = await this.store.leave(sealer.find(body.phone));
    log.info('WAITLIST_LEFT', 'a number asked to be taken off the waitlists', { rows });
    return { state: 'left' };
  }

  /**
   * Account deletion (PHONE_ERASERS): takes a deleted doctor's number off every list, with no cap and whether or not
   * the list is switched on now. With no sealer the list was never kept, so there is nothing to find.
   */
  async forgetPhone(phoneE164: string): Promise<number> {
    if (!this.sealer) return 0;
    return this.store.leave(this.sealer.find(phoneE164));
  }

  /**
   * Deletes counts of days gone by, numbers listed more than about 18 months ago, and numbers whose message went a
   * week ago (the scheduler's tick). Runs whether or not the list is switched on.
   */
  async purge(now = new Date()): Promise<{ counts: number; rows: number }> {
    const gone = await this.store.purge(indiaToday(now), keepCutoffs(now));
    if (gone.counts || gone.rows) log.info('WAITLIST_PURGED', 'old waitlist counts and rows were deleted', gone);
    return gone;
  }

  private open(): PhoneSealer {
    if (!this.env.WAITLIST_ENABLED || !this.sealer) throw off();
    return this.sealer;
  }

  /**
   * One join against the address and the day, or one leave against the address's own share of leaves. No address,
   * nothing kept: without it a flood could not be held. The day's joins warn in the log at four fifths and when used
   * up, since nothing checks that a number is the visitor's own (ADR-0022, open for Benson).
   */
  private async count(ip: string | undefined, now: Date, kind: 'join' | 'leave'): Promise<void> {
    // `cap` in the demo's words: `visitor` (this address's own share) or `shared` (the day's, everyone's).
    const limited = (cap: 'address' | 'all', message: string) => new AppError('RATE_LIMITED', message, undefined, { cap: cap === 'all' ? 'shared' : 'visitor', retryAfterSeconds: secondsToNextIndiaDay(now) });
    if (!ip) throw limited('address', 'This list cannot take a number from here right now.');
    const day = indiaToday(now);
    const key = addressKey(this.env.JWT_SECRET, day, ip);
    const perDay = this.env.WAITLIST_PER_DAY;
    const taken = kind === 'leave' ? await this.store.takeLeave(day, key, WAITLIST_LEAVES_PER_ADDRESS) : await this.store.take(day, key, { address: WAITLIST_PER_ADDRESS, all: perDay });
    if (taken.ok) {
      if (taken.all !== null && (taken.all === nearlyFull(perDay) || taken.all === perDay)) log.warn('WAITLIST_FILLING', "the waitlist's joins for the day are running out: check for a flood", { used: taken.all, perDay });
      return;
    }
    log.warn('WAITLIST_LIMIT', taken.cap === 'all' ? "the waitlist's day is used up" : 'an address used its waitlist share for the day', { cap: taken.cap, kind });
    throw limited(taken.cap, taken.cap === 'all' ? 'The list has taken all it can today. Try again tomorrow.' : 'That is a lot of requests from here today. Try again tomorrow.');
  }
}
