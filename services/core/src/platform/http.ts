import { routes, TRACE_HEADER } from '@skillrx/contracts';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { Readable } from 'node:stream';
import type { FastifyRequest, FastifyServerOptions, preParsingAsyncHookHandler } from 'fastify';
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
  const raw = rawBodyRoutes();
  fastify.addHook('onRoute', (opts) => {
    const methods = Array.isArray(opts.method) ? opts.method : [opts.method];
    for (const m of methods) {
      const limit = limits.get(`${m} ${opts.url}`);
      if (limit) opts.bodyLimit = limit;
      // A webhook signed over its exact bytes (the payment gateway's) keeps them: JSON.parse then stringify is not them.
      if (raw.has(`${m} ${opts.url}`)) {
        const prev = opts.preParsing ? (Array.isArray(opts.preParsing) ? opts.preParsing : [opts.preParsing]) : [];
        opts.preParsing = [...prev, keepRawBody];
      }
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
  const origins = allowedOrigins(env.CORS_ORIGINS);
  // Every method a declared route uses (the CORS default is GET, HEAD and POST only, which would block PUT and PATCH).
  // Credentials (the web refresh cookie) only for the listed origins: the list is exact, never `*` or a reflection.
  app.enableCors({ origin: origins, methods: corsMethods(), exposedHeaders: [TRACE_HEADER, 'retry-after'], credentials: true });
}

/** The exact origins allowed to call with credentials (CORS_ORIGINS). The web cookie's CSRF check reads the same list. */
export const allowedOrigins = (csv: string): string[] => csv.split(',').map((s) => s.trim()).filter(Boolean);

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

/** `METHOD path` of every declared route that keeps its raw body. */
export function rawBodyRoutes(): Set<string> {
  const all = Object.values(routes).flatMap((g) => Object.values(g) as Array<{ method: string; path: string; rawBody?: boolean }>);
  return new Set(all.filter((r) => r.rawBody).map((r) => `${r.method} ${r.path}`));
}

/** The exact request bytes of a route declared `rawBody` (undefined on any other route). */
export const rawBodyOf = (req: FastifyRequest): Buffer | undefined => (req as FastifyRequest & { rawBody?: Buffer }).rawBody;

/** Reads the body once, keeps the bytes on the request, and hands Fastify an identical stream to parse. */
const keepRawBody: preParsingAsyncHookHandler = async (req, _reply, payload) => {
  const chunks: Buffer[] = [];
  for await (const c of payload) chunks.push(typeof c === 'string' ? Buffer.from(c) : (c as Buffer));
  const body = Buffer.concat(chunks);
  (req as FastifyRequest & { rawBody?: Buffer }).rawBody = body;
  const out = Readable.from([body]) as Readable & { receivedEncodedLength?: number };
  out.receivedEncodedLength = body.length;
  return out;
};

/** The methods the browser may send: those of the declared routes, and HEAD. */
export function corsMethods(): string[] {
  const used = Object.values(routes).flatMap((g) => Object.values(g).map((r) => r.method));
  return [...new Set(['HEAD', ...used])].sort();
}
