/**
 * The admin probe's view of a search's two legs (ADR-0014 §4): one row per block, as a doctor's search has it, with
 * the block's NEAREST passage by meaning and its STRONGEST keyword match (a table is a passage per row, so a block
 * comes back several times). `shown` is the doctor's rule (search-merge): every word matched, or the block is within
 * the floor; a block with only some of the words passes on its own only when the meaning leg did not run. Pure.
 */
export interface ProbeKeywordRow {
  key: string;
  strong: boolean;
  whole: boolean;
  /** The passage has no vector the meaning leg could read: its words alone still count (search-read's rule). */
  unread: boolean;
}
/** `strong`: every word (exact or stem). `weak`: every word, the last as a prefix. `some`: only some of the words. */
export type ProbeWords = 'strong' | 'weak' | 'some';
export interface ProbeMeaningRow {
  key: string;
  distance: number;
}
export interface ProbeHit<K, M> {
  key: string;
  /** The row to describe the block by: its nearest passage, or its first keyword passage. */
  row: K | M;
  distance: number | null;
  keyword: ProbeWords | null;
  shown: boolean;
}

const RANK: Record<ProbeWords, number> = { strong: 0, weak: 1, some: 2 };

/**
 * Nearest blocks first (at most `each`), then blocks only keywords found (at most `each`, best match first, in the
 * leg's order). `meaning` null: the meaning leg did not run or failed.
 */
export function probeHits<K extends ProbeKeywordRow, M extends ProbeMeaningRow>(keyword: readonly K[], meaning: readonly M[] | null, floor: number, each: number): ProbeHit<K, M>[] {
  const words = new Map<string, { best: ProbeWords; row: K }>();
  const unread = new Set(keyword.filter((r) => r.unread).map((r) => r.key));
  for (const r of keyword) {
    const kind: ProbeWords = r.strong ? 'strong' : r.whole ? 'weak' : 'some';
    const had = words.get(r.key);
    if (!had) words.set(r.key, { best: kind, row: r });
    else if (RANK[kind] < RANK[had.best]) had.best = kind;
  }
  const nearest = new Map<string, M>();
  for (const r of meaning ?? []) {
    const had = nearest.get(r.key);
    if (!had || r.distance < had.distance) nearest.set(r.key, r);
  }
  const passes = (key: string): boolean => {
    const w = words.get(key)?.best;
    const d = nearest.get(key)?.distance;
    return (d !== undefined && d <= floor) || w === 'strong' || w === 'weak' || (w === 'some' && (meaning === null || unread.has(key)));
  };
  const near = [...nearest.values()]
    .sort((a, z) => a.distance - z.distance || a.key.localeCompare(z.key))
    .slice(0, each)
    .map((r): ProbeHit<K, M> => ({ key: r.key, row: r, distance: r.distance, keyword: words.get(r.key)?.best ?? null, shown: passes(r.key) }));
  const listed = new Set(near.map((h) => h.key));
  const byWords = [...words.entries()]
    .filter(([key]) => !listed.has(key))
    .sort((a, z) => RANK[a[1].best] - RANK[z[1].best])
    .slice(0, each)
    // A block the meaning leg did read, but past the nearest `each`: its distance is still known.
    .map(([key, w]): ProbeHit<K, M> => ({ key, row: w.row, distance: nearest.get(key)?.distance ?? null, keyword: w.best, shown: passes(key) }));
  return [...near, ...byWords];
}
