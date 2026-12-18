/**
 * How many times something happened for a key in the last minute, in this process (a second copy of learning's
 * `RateWindow`, which a context may not import; a third use moves it to `platform`). The first guard of a model
 * call: the day's count in the database is the one that holds across replicas.
 */
export class MinuteWindow {
  private readonly hits = new Map<string, number[]>();

  constructor(
    private readonly limit: number,
    private readonly maxKeys = 50_000,
  ) {}

  /** Records an event for `key` at `now` and says whether it is within the limit (a refused one is not recorded). */
  take(key: string, now: number): boolean {
    const recent = (this.hits.get(key) ?? []).filter((t) => t > now - 60_000);
    this.hits.delete(key);
    if (this.hits.size >= this.maxKeys) this.hits.delete(this.hits.keys().next().value as string);
    const ok = recent.length < this.limit;
    if (ok) recent.push(now);
    this.hits.set(key, recent);
    return ok;
  }
}
