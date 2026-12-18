import type { CorsRule, RangeAnswer } from '../domain/bucket-cors';

export type { CorsRule, RangeAnswer };

/**
 * The media bucket's own setup, as Listen's web player needs it (R1-182, ADR-0028 addendum): a CORS rule so a web
 * `<audio>` may stream and seek from the learner origins, and a check that the bucket answers `Range` with 206. A
 * narrow port beside OBJECT_STORE: only a real bucket (S3Store) has it; the in-memory bucket and no bucket bind null.
 */
/** What ensureCors did; `replaced` is 0 when nothing was written or the bucket had no CORS configuration. */
export interface CorsOutcome {
  done: 'set' | 'matched';
  replaced: number;
}

export const BUCKET_SETUP = Symbol('BUCKET_SETUP');

export interface BucketSetup {
  /**
   * Reads the bucket's CORS configuration and writes `rule` as its whole configuration only when it differs:
   * `matched` (nothing written) or `set`, with `replaced` the number of rules that were there before (any rule set in
   * the store's dashboard included: core owns the configuration whole). Throws StorageFailure when the store refuses,
   * cannot be reached, or does not implement the call (`STORAGE_CORS_UNSUPPORTED`).
   */
  ensureCors(rule: CorsRule): Promise<CorsOutcome>;
  /** GETs the first two bytes of `key` through a fresh presigned link, sending `origin` as a browser would. */
  rangeProbe(key: string, origin: string | null): Promise<RangeAnswer>;
}
