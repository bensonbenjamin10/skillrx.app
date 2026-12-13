import type { FastifyRequest } from 'fastify';
import { log } from '../../../platform/log';
import { ipKey } from '../../../platform/ip-key';

/**
 * What a sign-in request's source looked like on arrival: the raw X-Forwarded-For, the address Fastify derived from
 * it (`req.ip`, trusting TRUST_PROXY_HOPS hops) and the source key the limits count by. No phone, no code.
 */
export function forwardedFields(req: Pick<FastifyRequest, 'headers' | 'ip'>): { xForwardedFor: string | null; ip: string; sourceKey: string } {
  const xff = req.headers['x-forwarded-for'];
  return { xForwardedFor: (Array.isArray(xff) ? xff.join(', ') : xff) ?? null, ip: req.ip, sourceKey: ipKey(req.ip) };
}

/**
 * With AUTH_LOG_FORWARDED=true, logs `AUTH_FORWARDED` for each sign-in request, so the owner can confirm on the
 * deployed service that `req.ip` is the client's address and not the edge's (identity.md, "Sources"). Off by default.
 */
export function logForwarded(on: boolean, route: 'start' | 'verify', req: Pick<FastifyRequest, 'headers' | 'ip'>): void {
  if (on) log.info('AUTH_FORWARDED', `sign-in ${route}: client address as derived`, forwardedFields(req));
}
