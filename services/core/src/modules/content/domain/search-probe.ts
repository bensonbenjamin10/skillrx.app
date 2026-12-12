/**
 * The admin probe's view of a search's two legs (ADR-0014 §4): one row per block, as a doctor's search has it, with
 * the block's NEAREST passage by meaning and its STRONGEST keyword match (a table is a passage per row, so a block
 * comes back several times). `shown`: the doctor's rule, a keyword hit or a meaning hit within the floor. Pure.
 */
export interface ProbeKeywordRow {
  key: string;
  strong: boolean;
}
export interface ProbeMeaningRow {
  key: string;
  distance: number;
}
export interface ProbeHit<K, M> {
  key: string;
  /** The row to describe the block by: its nearest passage, or its first keyword passage. */
  row: K | M;
  distance: number | null;
  keyword: 'strong' | 'weak' | null;
  shown: boolean;
}

/** Nearest blocks first (at most `each`), then blocks only keywords found (at most `each`, strong before weak, in the leg's order). */
export function probeHits<K extends ProbeKeywordRow, M extends ProbeMeaningRow>(keyword: readonly K[], meaning: readonly M[], floor: number, each: number): ProbeHit<K, M>[] {
  const strength = new Map<string, { strong: boolean; row: K }>();
  for (const r of keyword) {
    const had = strength.get(r.key);
    if (!had) strength.set(r.key, { strong: r.strong, row: r });
    else if (r.strong) had.strong = true;
  }
  const word = (key: string) => (strength.has(key) ? (strength.get(key)!.strong ? ('strong' as const) : ('weak' as const)) : null);
  const nearest = new Map<string, M>();
  for (const r of meaning) {
    const had = nearest.get(r.key);
    if (!had || r.distance < had.distance) nearest.set(r.key, r);
  }
  const near = [...nearest.values()]
    .sort((a, z) => a.distance - z.distance || a.key.localeCompare(z.key))
    .slice(0, each)
    .map((r): ProbeHit<K, M> => ({ key: r.key, row: r, distance: r.distance, keyword: word(r.key), shown: r.distance <= floor || strength.has(r.key) }));
  const listed = new Set(near.map((h) => h.key));
  const wordsOnly = [...strength.entries()].filter(([key]) => !listed.has(key));
  const byWords = [...wordsOnly.filter(([, s]) => s.strong), ...wordsOnly.filter(([, s]) => !s.strong)]
    .slice(0, each)
    // A block the meaning leg did read, but past the nearest `each`: its distance is still known.
    .map(([key, s]): ProbeHit<K, M> => ({ key, row: s.row, distance: nearest.get(key)?.distance ?? null, keyword: s.strong ? 'strong' : 'weak', shown: true }));
  return [...near, ...byWords];
}
