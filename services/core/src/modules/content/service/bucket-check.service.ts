import { randomUUID } from 'node:crypto';
import { Inject, Injectable, type OnApplicationBootstrap, type OnModuleDestroy } from '@nestjs/common';
import { ENV, type Env } from '../../../config/env';
import { log } from '../../../platform/log';
import { runWithTrace } from '../../../platform/trace';
import { mediaCorsRule, rangeOk } from '../domain/bucket-cors';
import { LISTEN_STORE, type ListenStore } from '../repository/listen';
import { BUCKET_SETUP, type BucketSetup } from './bucket-ports';
import { StorageFailure } from './media-ports';

/** Started this long after boot, so the server is listening first; nothing waits on it. */
const START_DELAY_MS = 3_000;

const codeOf = (e: unknown): string => (e instanceof StorageFailure ? e.code : 'STORAGE_CHECK_ERROR');
/** A failure's own words carry only the call and its status (S3Store's messages), never a link or a key. */
const detailOf = (e: unknown): string => (e instanceof StorageFailure ? e.message : e instanceof Error ? e.name : 'unknown');

/**
 * Listen's production gate (ADR-0028 addendum, R1-182): the learner web app plays MP3s straight from the bucket by
 * presigned links and must seek. With a real bucket bound (and STORAGE_CORS_ENSURE on, the default), each boot, in the
 * background:
 * 1. keeps the bucket's CORS rule for this environment's web origins: `STORAGE_CORS_SET` (written, with the origins and
 *    `replaced`, the number of rules overwritten: a rule set in Railway's dashboard does not survive a boot),
 *    `STORAGE_CORS_OK` (already so), `STORAGE_CORS_SKIPPED` (no https origin configured) or `STORAGE_CORS_FAILED`;
 * 2. GETs the first two bytes of the newest ready Listen recording by a presigned link: `STORAGE_RANGE_OK` (206 and its
 *    Content-Range; `corsAllowed: true` when an origin was sent, which proves the rule is honoured),
 *    `STORAGE_RANGE_NO_CORS` (206, but the origin was not echoed), `STORAGE_RANGE_FAILED` (with the status, or the
 *    store's code) or `STORAGE_RANGE_SKIPPED` (none yet).
 * Off with APP_ENV=local.
 * Never throws and never fails boot; never logs a secret or a link.
 */
@Injectable()
export class BucketCheckService implements OnApplicationBootstrap, OnModuleDestroy {
  private timer: NodeJS.Timeout | null = null;

  constructor(
    @Inject(ENV) private readonly env: Pick<Env, 'APP_ENV' | 'STORAGE_CORS_ENSURE' | 'CORS_ORIGINS' | 'LEARNER_WEB_URL'>,
    @Inject(BUCKET_SETUP) private readonly bucket: BucketSetup | null,
    @Inject(LISTEN_STORE) private readonly listen: Pick<ListenStore, 'latestReadyFile'>,
  ) {}

  /**
   * Whether this boot runs the check: a real bucket, the switch on, and not APP_ENV=local, so a developer with a
   * deployed bucket's keys in a local .env never rewrites that bucket's rule with local origins.
   */
  get enabled(): boolean {
    return this.bucket !== null && this.env.STORAGE_CORS_ENSURE && this.env.APP_ENV !== 'local';
  }

  onApplicationBootstrap(): void {
    if (!this.enabled) return;
    this.timer = setTimeout(() => {
      this.timer = null;
      void this.run();
    }, START_DELAY_MS);
    this.timer.unref();
  }

  onModuleDestroy(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  /** Both steps, as a job of its own (its log lines carry a trace id). Resolves whatever happens. */
  run(): Promise<void> {
    return runWithTrace(randomUUID(), async () => {
      try {
        const origins = await this.ensureCors();
        await this.probeRange(origins[0] ?? null);
      } catch (e) {
        log.warn('STORAGE_CHECK_FAILED', 'bucket check threw at boot', { reason: codeOf(e), detail: detailOf(e) });
      }
    });
  }

  /** Step 1; the rule's origins (empty when skipped or failed). */
  private async ensureCors(): Promise<string[]> {
    const bucket = this.bucket;
    if (!bucket) return [];
    const rule = mediaCorsRule(this.env.CORS_ORIGINS, this.env.LEARNER_WEB_URL);
    if (!rule) {
      log.warn('STORAGE_CORS_SKIPPED', 'no https web origin in CORS_ORIGINS or LEARNER_WEB_URL: bucket CORS left as it is');
      return [];
    }
    try {
      const { done, replaced } = await bucket.ensureCors(rule);
      if (done === 'set') log.info('STORAGE_CORS_SET', 'media bucket CORS rule written', { origins: rule.allowedOrigins, replaced });
      else log.info('STORAGE_CORS_OK', 'media bucket CORS rule already in place', { origins: rule.allowedOrigins });
      return rule.allowedOrigins;
    } catch (e) {
      log.warn('STORAGE_CORS_FAILED', 'media bucket CORS rule not checked or written', { reason: codeOf(e), detail: detailOf(e) });
      return [];
    }
  }

  /** Step 2: a ranged GET as the web player's first seek, with one allowed origin when there is one. */
  private async probeRange(origin: string | null): Promise<void> {
    const bucket = this.bucket;
    if (!bucket) return;
    const key = await this.listen.latestReadyFile();
    if (!key) {
      log.info('STORAGE_RANGE_SKIPPED', 'no ready Listen recording to probe yet');
      return;
    }
    try {
      const a = await bucket.rangeProbe(key, origin);
      const corsAllowed = origin ? a.allowOrigin === origin || a.allowOrigin === '*' : null;
      const fields = { key, status: a.status, contentRange: a.contentRange, acceptRanges: a.acceptRanges, ...(corsAllowed === null ? {} : { corsAllowed }) };
      if (!rangeOk(a)) log.warn('STORAGE_RANGE_FAILED', 'bucket did not answer Range with 206', fields);
      else if (corsAllowed === false) log.warn('STORAGE_RANGE_NO_CORS', 'bucket answered Range with 206 but did not allow the web origin', fields);
      else log.info('STORAGE_RANGE_OK', 'bucket answered Range with 206', fields);
    } catch (e) {
      log.warn('STORAGE_RANGE_FAILED', 'ranged GET did not complete', { key, reason: codeOf(e), detail: detailOf(e) });
    }
  }
}
