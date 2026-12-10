import type { FastifyReply, FastifyRequest } from 'fastify';
import { AppError } from '../../../platform/errors';
import type { McpConfig } from '../service/mcp-config';

/** Helpers the connector's controllers share (ADR-0004). */

/** Off means the connector does not exist: every one of its routes is NOT_FOUND. */
export function ensureOn(config: McpConfig): void {
  if (!config.enabled) throw new AppError('NOT_FOUND', 'Not found.');
}

/**
 * This API's public origin for the OAuth metadata: PUBLIC_API_URL when set. Only a local API derives it from the
 * request (MCP Inspector); outside local, env validation requires PUBLIC_API_URL, so the issuer never comes from a
 * Host header a caller chose.
 */
export function publicOrigin(config: McpConfig, req: FastifyRequest): string {
  if (config.publicApiUrl) return config.publicApiUrl;
  if (config.appEnv !== 'local') throw new AppError('DEPENDENCY_UNAVAILABLE', 'Set PUBLIC_API_URL before switching on the AI connector.');
  return `${req.protocol}://${req.host}`;
}

/** OAuth clients post `application/x-www-form-urlencoded` (RFC 6749 §4.1.3); some send JSON. */
export function formOrJson(body: unknown): Record<string, unknown> {
  if (typeof body === 'string' || Buffer.isBuffer(body)) return Object.fromEntries(new URLSearchParams(body.toString()));
  return body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
}

/**
 * A fixed-window counter per key, in this process. The open OAuth endpoints take 30 a minute per client IP and each
 * connection 120 MCP calls a minute: enough for any real AI app, too little to fill a table. One replica today; a
 * shared limiter replaces this when core scales out.
 */
export class WindowLimiter {
  private readonly hits = new Map<string, { n: number; until: number }>();
  constructor(
    private readonly max: number,
    private readonly windowMs = 60_000,
  ) {}

  /** Seconds to wait, or 0 when the hit is allowed. */
  hit(key: string, now = Date.now()): number {
    if (this.hits.size > 10_000) for (const [k, v] of this.hits) if (v.until <= now) this.hits.delete(k);
    const cur = this.hits.get(key);
    if (!cur || cur.until <= now) {
      this.hits.set(key, { n: 1, until: now + this.windowMs });
      return 0;
    }
    cur.n += 1;
    return cur.n > this.max ? Math.ceil((cur.until - now) / 1000) : 0;
  }
}

export function slowDown(reply: FastifyReply, seconds: number) {
  return reply.status(429).header('retry-after', String(seconds)).send({ error: 'slow_down', error_description: 'Too many requests. Try again shortly.' });
}
