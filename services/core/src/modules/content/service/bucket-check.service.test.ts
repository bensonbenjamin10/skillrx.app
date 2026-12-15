import { afterEach, describe, expect, it, vi } from 'vitest';
import type { RangeAnswer } from '../domain/bucket-cors';
import { BucketCheckService } from './bucket-check.service';
import type { BucketSetup } from './bucket-ports';
import { StorageFailure } from './media-ports';

const env = { APP_ENV: 'staging' as const, STORAGE_CORS_ENSURE: true, CORS_ORIGINS: 'https://learner.up.railway.app,http://localhost:8081', LEARNER_WEB_URL: 'https://learner.up.railway.app/' };
const ok206: RangeAnswer = { status: 206, contentRange: 'bytes 0-1/48213', acceptRanges: 'bytes', allowOrigin: 'https://learner.up.railway.app' };
const KEY = 'listen/ab12.5f0e.mp3';

const bucketOf = (over: Partial<BucketSetup> = {}): BucketSetup & { ensureCors: ReturnType<typeof vi.fn>; rangeProbe: ReturnType<typeof vi.fn> } => ({
  ensureCors: vi.fn(async () => ({ done: 'set' as const, replaced: 0 })),
  rangeProbe: vi.fn(async () => ok206),
  ...over,
}) as never;
const listenOf = (key: string | null | Error = KEY) => ({ latestReadyFile: vi.fn(async () => (key instanceof Error ? Promise.reject(key) : key)) });

/** Runs the check and returns its log lines, parsed. */
async function linesOf(svc: BucketCheckService): Promise<Array<Record<string, unknown>>> {
  const out = vi.spyOn(process.stdout, 'write').mockReturnValue(true);
  try {
    await svc.run();
    return out.mock.calls.map((c) => JSON.parse(String(c[0])) as Record<string, unknown>);
  } finally {
    out.mockRestore();
  }
}
const codes = (lines: Array<Record<string, unknown>>) => lines.map((l) => l.code);

afterEach(() => vi.useRealTimers());

describe('BucketCheckService', () => {
  it('writes the rule for this environment\'s https origins, then probes the newest ready recording: SET and RANGE_OK', async () => {
    const bucket = bucketOf();
    const lines = await linesOf(new BucketCheckService(env, bucket, listenOf()));
    expect(codes(lines)).toEqual(['STORAGE_CORS_SET', 'STORAGE_RANGE_OK']);
    expect(bucket.ensureCors.mock.calls[0]![0]).toMatchObject({ allowedOrigins: ['https://learner.up.railway.app'], allowedMethods: ['GET', 'HEAD'], allowedHeaders: ['Range'], maxAgeSeconds: 3600 });
    expect(lines[0]).toMatchObject({ origins: ['https://learner.up.railway.app'] });
    expect(bucket.rangeProbe).toHaveBeenCalledWith(KEY, 'https://learner.up.railway.app');
    expect(lines[1]).toMatchObject({ key: KEY, status: 206, contentRange: 'bytes 0-1/48213', corsAllowed: true });
    expect(lines.every((l) => typeof l.traceId === 'string' && l.traceId !== 'untraced')).toBe(true);
  });

  it('an unchanged rule logs CORS_OK', async () => {
    const lines = await linesOf(new BucketCheckService(env, bucketOf({ ensureCors: vi.fn(async () => ({ done: 'matched' as const, replaced: 0 })) }), listenOf()));
    expect(codes(lines)).toEqual(['STORAGE_CORS_OK', 'STORAGE_RANGE_OK']);
  });

  it('SET logs how many rules it replaced, so a wiped dashboard rule shows', async () => {
    const lines = await linesOf(new BucketCheckService(env, bucketOf({ ensureCors: vi.fn(async () => ({ done: 'set' as const, replaced: 2 })) }), listenOf()));
    expect(lines[0]).toMatchObject({ code: 'STORAGE_CORS_SET', replaced: 2 });
  });

  it('a 206 whose origin the bucket did not echo is RANGE_NO_CORS (warn), never RANGE_OK', async () => {
    const lines = await linesOf(new BucketCheckService(env, bucketOf({ rangeProbe: vi.fn(async () => ({ ...ok206, allowOrigin: null })) }), listenOf()));
    expect(codes(lines)).toEqual(['STORAGE_CORS_SET', 'STORAGE_RANGE_NO_CORS']);
    expect(lines[1]).toMatchObject({ level: 'warn', status: 206, corsAllowed: false });
  });

  it('a CORS_UNSUPPORTED store is CORS_FAILED with that reason', async () => {
    const bucket = bucketOf({ ensureCors: vi.fn(async () => Promise.reject(new StorageFailure('STORAGE_CORS_UNSUPPORTED', 'GetBucketCors answered 501'))) });
    const lines = await linesOf(new BucketCheckService(env, bucket, listenOf()));
    expect(lines[0]).toMatchObject({ code: 'STORAGE_CORS_FAILED', reason: 'STORAGE_CORS_UNSUPPORTED' });
  });

  it('a 200 (Range ignored) and a 403 (link refused) are RANGE_FAILED with the status', async () => {
    for (const a of [{ status: 200, contentRange: null }, { status: 403, contentRange: null }]) {
      const lines = await linesOf(new BucketCheckService(env, bucketOf({ rangeProbe: vi.fn(async () => ({ ...a, acceptRanges: null, allowOrigin: null })) }), listenOf()));
      expect(codes(lines)).toEqual(['STORAGE_CORS_SET', 'STORAGE_RANGE_FAILED']);
      expect(lines[1]).toMatchObject({ level: 'warn', status: a.status, corsAllowed: false });
    }
  });

  it('a CORS refusal is CORS_FAILED with its typed code, and the probe still runs (no origin sent)', async () => {
    const bucket = bucketOf({ ensureCors: vi.fn(async () => Promise.reject(new StorageFailure('STORAGE_REJECTED', 'PutBucketCors answered 403'))) });
    const lines = await linesOf(new BucketCheckService(env, bucket, listenOf()));
    expect(codes(lines)).toEqual(['STORAGE_CORS_FAILED', 'STORAGE_RANGE_OK']);
    expect(lines[0]).toMatchObject({ level: 'warn', code: 'STORAGE_CORS_FAILED', reason: 'STORAGE_REJECTED', detail: 'PutBucketCors answered 403' });
    expect(bucket.rangeProbe).toHaveBeenCalledWith(KEY, null);
    expect(lines[1]).not.toHaveProperty('corsAllowed');
  });

  it('no https origin: CORS_SKIPPED, nothing written; no ready recording: RANGE_SKIPPED', async () => {
    const bucket = bucketOf();
    const lines = await linesOf(new BucketCheckService({ ...env, CORS_ORIGINS: 'http://localhost:8081', LEARNER_WEB_URL: undefined }, bucket, listenOf(null)));
    expect(codes(lines)).toEqual(['STORAGE_CORS_SKIPPED', 'STORAGE_RANGE_SKIPPED']);
    expect(bucket.ensureCors).not.toHaveBeenCalled();
    expect(bucket.rangeProbe).not.toHaveBeenCalled();
  });

  it('never throws: a network failure in the probe, an untyped throw and a database error are logged', async () => {
    const down = bucketOf({ rangeProbe: vi.fn(async () => Promise.reject(new StorageFailure('STORAGE_UNAVAILABLE', 'ranged GET failed: TimeoutError'))) });
    const a = await linesOf(new BucketCheckService(env, down, listenOf()));
    expect(a[1]).toMatchObject({ code: 'STORAGE_RANGE_FAILED', key: KEY, reason: 'STORAGE_UNAVAILABLE', detail: 'ranged GET failed: TimeoutError' });
    const weird = bucketOf({ ensureCors: vi.fn(() => { throw new TypeError('boom'); }) });
    expect(codes(await linesOf(new BucketCheckService(env, weird, listenOf()))))
      .toEqual(['STORAGE_CORS_FAILED', 'STORAGE_RANGE_OK']);
    const db = await linesOf(new BucketCheckService(env, bucketOf(), listenOf(new Error('connection refused'))));
    expect(codes(db)).toEqual(['STORAGE_CORS_SET', 'STORAGE_CHECK_FAILED']);
    expect(db[1]).toMatchObject({ level: 'warn', reason: 'STORAGE_CHECK_ERROR', detail: 'Error' });
  });

  it('logs no secret and no link', async () => {
    const bucket = bucketOf({ rangeProbe: vi.fn(async () => ({ ...ok206, status: 403 })) });
    const text = JSON.stringify(await linesOf(new BucketCheckService(env, bucket, listenOf())));
    expect(text).not.toMatch(/X-Amz-|Signature|Credential|https:\/\/[^"]*\.mp3/);
  });

  it('is off with APP_ENV=local even with a real bucket (a deployed bucket\'s keys in a local .env), and never starts', async () => {
    const local = new BucketCheckService({ ...env, APP_ENV: 'local' }, bucketOf(), listenOf());
    expect(local.enabled).toBe(false);
    vi.useFakeTimers();
    const bucket = bucketOf();
    new BucketCheckService({ ...env, APP_ENV: 'local' }, bucket, listenOf()).onApplicationBootstrap();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(bucket.ensureCors).not.toHaveBeenCalled();
  });

  it('is off without a real bucket or with STORAGE_CORS_ENSURE=false; on, it starts after boot and stops on shutdown', async () => {
    expect(new BucketCheckService(env, null, listenOf()).enabled).toBe(false);
    expect(new BucketCheckService({ ...env, STORAGE_CORS_ENSURE: false }, bucketOf(), listenOf()).enabled).toBe(false);
    expect(new BucketCheckService(env, bucketOf(), listenOf()).enabled).toBe(true);
    vi.useFakeTimers();
    const off = bucketOf();
    new BucketCheckService({ ...env, STORAGE_CORS_ENSURE: false }, off, listenOf()).onApplicationBootstrap();
    const bucket = bucketOf();
    const svc = new BucketCheckService(env, bucket, listenOf());
    const out = vi.spyOn(process.stdout, 'write').mockReturnValue(true);
    svc.onApplicationBootstrap();
    expect(bucket.ensureCors).not.toHaveBeenCalled(); // boot is not held up
    await vi.advanceTimersByTimeAsync(3_000);
    expect(bucket.ensureCors).toHaveBeenCalledTimes(1);
    const stopped = bucketOf();
    const early = new BucketCheckService(env, stopped, listenOf());
    early.onApplicationBootstrap();
    early.onModuleDestroy();
    await vi.advanceTimersByTimeAsync(10_000);
    out.mockRestore();
    expect(stopped.ensureCors).not.toHaveBeenCalled();
    expect(off.ensureCors).not.toHaveBeenCalled();
  });
});
