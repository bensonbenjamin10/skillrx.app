/**
 * How far a doctor has reached in a topic (R1-08 review, M1 and H1), pure. The furthest block never moves back when
 * the doctor scrolls up, and the meter's limit opens reading up to it. For a metered doctor it cannot jump: it moves
 * forward at most one block per {@link SECONDS_PER_BLOCK} of wall time since it last moved, banking at most
 * {@link BANK_SECONDS} (so at most six blocks in one save). The reach clock carries fractions forward like the meter's
 * cursor, so a doctor saving every second gains no more than one saving every minute. A save further on is still
 * recorded as the place; it just does not count as reached beyond what the clock allows.
 */
export const SECONDS_PER_BLOCK = 10;
export const BANK_SECONDS = 60;

export interface Reach {
  /** Index of the furthest block in the live note; -1 when nothing is reached yet. */
  index: number;
  /** When it last moved (the reach clock); null when never (a fresh topic or a row saved before reach existed). */
  at: Date | null;
}

/** The reach after a save at block `target`. Unmetered (a plan, the taster): reach follows the save. */
export function advance(prev: Reach, target: number, now: Date, metered: boolean): Reach {
  if (target <= prev.index) return prev;
  if (!metered) return { index: target, at: now };
  const floor = now.getTime() - BANK_SECONDS * 1000;
  const from = Math.min(now.getTime(), Math.max(prev.at?.getTime() ?? floor, floor));
  const steps = Math.floor((now.getTime() - from) / (SECONDS_PER_BLOCK * 1000));
  const index = Math.min(target, prev.index + steps);
  if (index === prev.index) return prev;
  return { index, at: new Date(from + (index - prev.index) * SECONDS_PER_BLOCK * 1000) };
}

/**
 * The stored reach in the live note: the furthest block while it is in the note. The saved place (which a save may
 * put anywhere) stands in only when there is no furthest block in the note: a row saved before reach was kept, or a
 * republish that dropped the block.
 */
export function reachIn(blockIds: readonly string[], furthestBlockId: string | null, savedBlockId: string | null, at: Date | null): Reach {
  const f = furthestBlockId ? blockIds.indexOf(furthestBlockId) : -1;
  if (f >= 0) return { index: f, at };
  return { index: savedBlockId ? blockIds.indexOf(savedBlockId) : -1, at };
}

/** The furthest block of the live note (`blockIds`) a doctor reached, by their stored place, or null. */
export function furthestBlock(blockIds: readonly string[], p: { furthestBlockId?: string | null; blockId: string } | null): string | null {
  const r = reachIn(blockIds, p?.furthestBlockId ?? null, p?.blockId ?? null, null);
  return r.index < 0 ? null : blockIds[r.index]!;
}
