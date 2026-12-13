import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { type CanActivate, type ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { WEBSITE_KEY_HEADER } from '@skillrx/contracts';
import type { FastifyRequest } from 'fastify';
import { ENV, type Env } from '../../../config/env';
import { AppError } from '../../../platform/errors';

/**
 * Lets in only the website's own server (ADR-0021 §6): the request carries one of the accepted `WEBSITE_API_KEY`s.
 * Two may be accepted at once, so the key can be changed without an outage. With none set the route is switched off
 * and says so (DEPENDENCY_UNAVAILABLE), whatever is sent. Keys are compared as keyed hashes of equal length, in
 * constant time, so neither a key's length nor how much of it matched can be timed.
 */
@Injectable()
export class WebsiteKeyGuard implements CanActivate {
  private readonly salt = randomBytes(32);
  private readonly accepted: Buffer[];

  constructor(@Inject(ENV) env: Pick<Env, 'WEBSITE_API_KEY'>) {
    this.accepted = env.WEBSITE_API_KEY.map((k) => this.print(k));
  }

  canActivate(ctx: ExecutionContext): boolean {
    if (this.accepted.length === 0) throw new AppError('DEPENDENCY_UNAVAILABLE', 'The Ask Rx demo is not switched on here.');
    const sent = ctx.switchToHttp().getRequest<FastifyRequest>().headers[WEBSITE_KEY_HEADER];
    const print = this.print(typeof sent === 'string' ? sent : '');
    let ok = false;
    for (const k of this.accepted) ok = timingSafeEqual(print, k) || ok;
    if (!ok) throw new AppError('UNAUTHENTICATED', 'This route is for the SkillRx website.');
    return true;
  }

  private print(key: string): Buffer {
    return createHmac('sha256', this.salt).update(key).digest();
  }
}
