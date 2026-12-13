/**
 * Plan with Rx: what the doctor chose to read first (one topic, or a part of the book). Pure.
 *
 * The choice is a stable partition of the path's order: the taster stays first, then the chosen topics in path
 * order, then the rest unchanged. It counts from a date (the day after the doctor applied it), and every earlier
 * choice is kept with its date, so a day gone by is judged in the order the plan had on that day and choosing
 * something first never re-judges the past.
 */
export interface FirstChoice {
  /** The doctor's date this choice counts from. */
  from: string;
  /** The chosen topics. Empty: the choice was cleared, and the path's own order is back. */
  slugs: ReadonlySet<string>;
}

/**
 * The plan's order on each of its days: `ordered` (the path's order, the taster first) with the choice in force that
 * day applied. `dateOf(day)` is the date of a day of the plan. A day's order is the same array for every day the same
 * choice was in force, so a caller can tell two days' orders apart by identity.
 */
export function orderWith<T extends { slug: string }>(ordered: readonly T[], tasterSlug: string | null, firsts: readonly FirstChoice[], dateOf: (day: number) => string): (day: number) => readonly T[] {
  if (!firsts.length) return () => ordered;
  const orders = firsts.map(({ slugs }) => {
    const chosen = (t: T): boolean => t.slug !== tasterSlug && slugs.has(t.slug);
    return ordered.some(chosen) ? [...ordered.filter((t) => t.slug === tasterSlug), ...ordered.filter(chosen), ...ordered.filter((t) => t.slug !== tasterSlug && !chosen(t))] : ordered;
  });
  return (day) => {
    const date = dateOf(day);
    let order = ordered;
    firsts.forEach((f, n) => {
      if (f.from <= date) order = orders[n]!;
    });
    return order;
  };
}
