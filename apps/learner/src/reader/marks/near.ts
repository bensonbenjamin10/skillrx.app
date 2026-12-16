/** Rows within this many view heights above the view, and below its top, are drawn (one above, the view and two below). */
const DRAW = { above: 1, below: 3 } as const;
/** A drawn row is let go (its canvas released, its height kept) once it is further than three view heights from the view. */
const KEEP = { above: 3, below: 4 } as const;

/**
 * Which rows of My marks are near its view (R1-178): an ink row paints its ink and loads its picture only then, so a
 * long list draws what is seen. Near: within a view's height above it or two below. A drawn row stays drawn while it is
 * within three view heights of the view, so a small scroll back and forth does not redraw it, and is let go beyond
 * that, so a long scroll does not leave every canvas held (review M4). Returns the new set, or null when it is the same
 * (no new render). Pure.
 */
export function nearRows(spans: ReadonlyMap<string, { y: number; h: number }>, view: { y: number; h: number }, had: ReadonlySet<string>): Set<string> | null {
  if (view.h <= 0) return null;
  const within = (s: { y: number; h: number }, by: { above: number; below: number }) => s.y + s.h >= view.y - by.above * view.h && s.y <= view.y + by.below * view.h;
  const out = new Set<string>();
  for (const [id, s] of spans) if (within(s, DRAW) || (had.has(id) && within(s, KEEP))) out.add(id);
  if (out.size === had.size && [...out].every((id) => had.has(id))) return null;
  return out;
}
