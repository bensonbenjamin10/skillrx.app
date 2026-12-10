import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';
import { AppModule } from './app.module';
import { loadEnv } from './config/env';
import { configureHttpApp, fastifyOptions } from './platform/http';
import { log } from './platform/log';
import { runWithTrace } from './platform/trace';

async function bootstrap(): Promise<void> {
  const env = loadEnv();
  const app = await NestFactory.create<NestFastifyApplication>(AppModule.forRoot(env), new FastifyAdapter(fastifyOptions(env)), {
    logger: ['error', 'warn'],
  });
  configureHttpApp(app, env);
  app.enableShutdownHooks();
  await app.listen({ port: env.PORT, host: '0.0.0.0' });
  log.info('CORE_STARTED', `core listening on :${env.PORT}`, { env: env.NODE_ENV });
}

runWithTrace('boot', bootstrap).catch((e: unknown) => {
  log.error('CORE_BOOT_FAILED', e instanceof Error ? e.message : String(e));
  process.exit(1);
});
