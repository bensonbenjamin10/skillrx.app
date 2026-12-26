import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';
import { Test } from '@nestjs/testing';
import { AppModule } from './app.module';
import type { Env } from './config/env';
import { configureHttpApp, fastifyOptions } from './platform/http';

/** Builds the real configured app for tests. Pass overrides to swap a port for a fake (unit tests only). */
export async function buildTestApp(
  env: Partial<Env> & Pick<Env, 'DATABASE_URL'>,
  overrides: Array<{ token: symbol | (new (...a: never[]) => unknown); value: unknown }> = [],
): Promise<NestFastifyApplication> {
  const full: Env = {
    NODE_ENV: 'test',
    APP_ENV: 'local',
    PORT: 0,
    CORS_ORIGINS: '',
    AUTH_COOKIE_SAMESITE: 'none',
    TRUST_PROXY_HOPS: 1,
    AUTH_LOG_FORWARDED: false,
    JWT_SECRET: 'test-secret-test-secret-test-secret-0123',
    ADMIN_PHONES: [],
    CONTENT_ASSET_HOSTS: [],
    ADMIN_MCP_ENABLED: false,
    ADMIN_MCP_WRITES_ENABLED: false,
    RECALL_IN_TODAY: true, // the real default (env.ts): Today leads with recall
    NUDGE_AI_LINES: 'shadow', // the real default: lines are written and logged, the fixed words go out
    DEV_CHECKOUT: false,
    GEMINI_MODEL: 'gemini-3.8-flash',
    ANTHROPIC_MODEL: 'claude-opus-5-6',
    GEMINI_EMBED_MODEL: 'gemini-embedding-001',
    STORAGE_S3_REGION: 'auto',
    STORAGE_S3_URL_STYLE: 'virtual-host',
    STORAGE_CORS_ENSURE: false, // no real bucket in tests; BucketCheckService is unit-tested
    SEARCH_INDEXER_ENABLED: false, // tests call SearchIndexer.tick(now) themselves
    LISTEN_RECORDER_ENABLED: false, // tests call ListenRecorder.tick(now) themselves
    LISTEN_DAILY_CHARS_STANDARD: 1_000_000,
    LISTEN_MAX_SECTION_CHARS: 20_000,
    DEV_VOICE: false, // no voice unless a test binds the dev voice
    GOOGLE_TTS_SPEAKING_RATE: 1, // no Google key in tests: no vendor is ever called
    ACCOUNT_DELETION_WINDOW_DAYS: 30,
    ACCOUNT_DELETION_TICK_ENABLED: false, // tests call AccountDeletionService.tick(now) themselves
    WEBSITE_API_KEY: [], // the website's demo is off unless a test sets a key
    ASK_DEMO_PER_DAY: 500,
    ASK_DEMO_PURGE_ENABLED: false, // tests call AskDemoService.purge(now) themselves
    NOTES_PURGE_ENABLED: false, // tests call SectionNotesService.purge(now) themselves
    WAITLIST_ENABLED: false, // the website's waitlist is off unless a test turns it on
    WAITLIST_PER_DAY: 1000,
    WAITLIST_PURGE_ENABLED: false, // tests call WaitlistService.purge(now) themselves
    UPDATES_ENGINE_ENABLED: false,
    UPDATES_LOAD_SHIPPED: false, // tests call UpdatesReviewService.loadShipped() themselves
    UPDATES_SPECIALTIES: ['general-medicine'],
    UPDATES_CATCH_UP: new Map(),
    STAGES_OPEN: ['resident', 'practice'], // the real default (ADR-0050); a test of a closed stage opens it
    REMINDERS_ENABLED: false, // the scheduler's timer stays off in tests; they call RemindersService.tick(now)
    ...env,
  };
  let builder = Test.createTestingModule({ imports: [AppModule.forRoot(full)] });
  for (const o of overrides) builder = builder.overrideProvider(o.token).useValue(o.value);
  const app = (await builder.compile()).createNestApplication<NestFastifyApplication>(new FastifyAdapter(fastifyOptions(full)));
  configureHttpApp(app, full);
  await app.init();
  await app.getHttpAdapter().getInstance().ready();
  return app;
}
