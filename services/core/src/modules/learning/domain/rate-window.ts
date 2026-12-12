/**
 * A per-key sliding window: at most `limit` events in `windowMs`. In process (each replica keeps its own), so it is a
 * cost guard on cheap reads like search, not an authority: anything that spends money or meters reading is counted in
 * the database. Keys idle past the window are forgotten. Pure apart from its own map.
 */
export class RateWindow {
  private readonly hits = new Map<string, number[]>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
    private readonly maxKeys = 50_000,
  ) {}

  /** Records an event for `key` at `now` and says whether it is within the limit (a refused event is not recorded). */
  take(key: string, now: number): boolean {
    const since = now - this.windowMs;
    const recent = (this.hits.get(key) ?? []).filter((t) => t > since);
    if (recent.length >= this.limit) {
      this.hits.set(key, recent);
      return false;
    }
    recent.push(now);
    this.hits.delete(key);
    if (this.hits.size >= this.maxKeys) this.hits.delete(this.hits.keys().next().value as string);
    this.hits.set(key, recent);
    return true;
  }
}
