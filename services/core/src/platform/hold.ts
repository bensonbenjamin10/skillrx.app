/**
 * Keeps the answer to a public read in memory for a short while, so that anonymous visitors cost the database one read
 * however many ask. Asks made while the first is under way share it. A read that fails is not kept. A key's answer is
 * read again once it is older than `ms`; old keys are dropped as others are read, so it never outgrows what was found.
 */
export class Hold<T> {
  private readonly kept = new Map<string, { until: number; read: Promise<T> }>();

  constructor(private readonly ms: number) {}

  get(key: string, read: () => Promise<T>, now = Date.now()): Promise<T> {
    const was = this.kept.get(key);
    if (was && was.until > now) return was.read;
    for (const [k, v] of this.kept) if (v.until <= now) this.kept.delete(k);
    const entry = { until: now + this.ms, read: read() };
    this.kept.set(key, entry);
    entry.read.catch(() => {
      if (this.kept.get(key) === entry) this.kept.delete(key);
    });
    return entry.read;
  }
}
