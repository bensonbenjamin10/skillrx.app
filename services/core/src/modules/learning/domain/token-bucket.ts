/**
 * A per-key token bucket: up to `burst` tokens, refilled at `perMinute` a minute; a call takes `cost` or is refused
 * (and takes nothing). For a weighted rate, where calls cost different amounts (ink: points and ids, R1-24b). In
 * process, as RateWindow: a cost guard, not an authority. Keys idle long enough to be full again are forgotten.
 */
export class TokenBucket {
  private readonly buckets = new Map<string, { tokens: number; at: number }>();

  constructor(
    private readonly perMinute: number,
    private readonly burst: number,
    private readonly maxKeys = 50_000,
  ) {}

  /** Takes `cost` from `key`'s bucket at `now` if it holds that many, and says whether it did. */
  take(key: string, cost: number, now: number): boolean {
    const was = this.buckets.get(key);
    // A clock that steps back refills nothing (and takes nothing).
    const at = was ? Math.max(was.at, now) : now;
    const tokens = was ? Math.min(this.burst, was.tokens + ((at - was.at) * this.perMinute) / 60_000) : this.burst;
    this.buckets.delete(key);
    if (this.buckets.size >= this.maxKeys) this.forget(now);
    const ok = cost <= tokens;
    this.buckets.set(key, { tokens: ok ? tokens - cost : tokens, at });
    return ok;
  }

  /** Forgets keys that are full again (the same as never seen), else the oldest. */
  private forget(now: number): void {
    for (const [key, b] of this.buckets) if (b.tokens + (Math.max(0, now - b.at) * this.perMinute) / 60_000 >= this.burst) this.buckets.delete(key);
    if (this.buckets.size >= this.maxKeys) this.buckets.delete(this.buckets.keys().next().value as string);
  }
}
