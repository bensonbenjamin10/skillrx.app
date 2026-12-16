/**
 * Which rows of My marks are near its view (R1-178): an ink row paints its ink and loads its picture only then, so a
 * long list draws what is seen. Near: within a view's height above it or two below. A row once near stays drawn.
 * Returns the grown set, or null when nothing joined (no new render). Pure.
 */
export function nearRows(spans: ReadonlyMap<string, { y: number; h: number }>, view: { y: number; h: number }, had: ReadonlySet<string>): Set<string> | null {
  if (view.h <= 0) return null;
  const top = view.y - view.h;
  const bottom = view.y + 3 * view.h;
  let out: Set<string> | null = null;
  for (const [id, s] of spans) {
    if (had.has(id) || s.y + s.h < top || s.y > bottom) continue;
    out ??= new Set(had);
    out.add(id);
  }
  return out;
}
