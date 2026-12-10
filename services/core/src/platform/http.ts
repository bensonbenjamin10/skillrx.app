import { TRACE_HEADER } from '@skillrx/contracts';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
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
  app.enableCors({ origin: origins, exposedHeaders: [TRACE_HEADER] });
}
