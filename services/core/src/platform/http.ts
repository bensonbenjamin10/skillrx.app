import { routes, TRACE_HEADER } from '@skillrx/contracts';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import type { FastifyServerOptions } from 'fastify';
import type { Env } from '../config/env';
import { ErrorFilter } from './errors';
import { log } from './log';
import { runWithTrace, traceIdFrom } from './trace';

/**
 * Shared by main.ts and the tests, so tests exercise the same configured app as production:
 * a trace id on every request and response, typed errors, CORS from the env allowlist.
 */
export function configureHttpApp(app: NestFastifyApplication, env: Pick<Env, 'CORS_ORIGINS'>): void {
  const fastify = app.getHttpAdapter().getInstance();
  // A route that declares `bodyLimit` (the content import routes: 2 MiB) gets it; every other route keeps 1 MiB.
  // Registered before app.init(), which is when Nest adds its routes.
  const limits = bodyLimits();
  fastify.addHook('onRoute', (opts) => {
    const methods = Array.isArray(opts.method) ? opts.method : [opts.method];
    for (const m of methods) {
      const limit = limits.get(`${m} ${opts.url}`);
      if (limit) opts.bodyLimit = limit;
    }
  });
  fastify.addHook('onRequest', (req, reply, done) => {
    const traceId = traceIdFrom(req.headers[TRACE_HEADER]);
    void reply.header(TRACE_HEADER, traceId);
    runWithTrace(traceId, done);
  });
  fastify.addHook('onResponse', (req, reply, done) => {
    log.info('HTTP_REQUEST', `${req.method} ${req.routeOptions.url ?? req.url}`, {
      status: reply.statusCode,
      ms: Math.round(reply.elapsedTime),
    });
    done();
  });
  app.useGlobalFilters(new ErrorFilter());
  const origins = env.CORS_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean);
  // Every method a declared route uses (the CORS default is GET, HEAD and POST only, which would block PUT and PATCH).
  app.enableCors({ origin: origins, methods: corsMethods(), exposedHeaders: [TRACE_HEADER] });
}

/**
 * Fastify options for main.ts and the tests. Trust exactly the proxy hops in front of us (`true` would let a client
 * spoof its IP through X-Forwarded-For). A hop count is passed as a function because Fastify 5 refuses a bare number:
 * it cannot know every request arrives through the proxy. On Railway it does: the service has no public port of its own.
 * Trusting a hop also trusts its X-Forwarded-Host/Proto: never build URLs from req.host; use configured origins.
 */
export function fastifyOptions(env: Pick<Env, 'TRUST_PROXY_HOPS'>): FastifyServerOptions {
  const hops = env.TRUST_PROXY_HOPS;
  return { trustProxy: hops > 0 ? (_addr: string, i: number) => i < hops : false };
}

/** `METHOD path` → bytes, for every declared route with its own body limit. */
export function bodyLimits(): Map<string, number> {
  const all = Object.values(routes).flatMap((g) => Object.values(g) as Array<{ method: string; path: string; bodyLimit?: number }>);
  return new Map(all.filter((r) => r.bodyLimit).map((r) => [`${r.method} ${r.path}`, r.bodyLimit!]));
}

/** The methods the browser may send: those of the declared routes, and HEAD. */
export function corsMethods(): string[] {
  const used = Object.values(routes).flatMap((g) => Object.values(g).map((r) => r.method));
  return [...new Set(['HEAD', ...used])].sort();
}
