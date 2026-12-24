/**
 * How a tab opens in the apps, from the routes on the stack (the page in front last). `stay`: it is the page in front.
 * `back`: it is behind the page, so it is gone back to, as she left it (Find opened Search over the Library).
 * `clear`: other pages are behind this one, so they go first; else the new tab would have the old one under it, and
 * Android's Back or a swipe would land there. `replace`: the page is alone, and the tab takes its place.
 */
export type TabMove = 'stay' | 'back' | 'clear' | 'replace';

export function tabMove(routes: readonly string[], tab: string): TabMove {
  if (routes.at(-1) === tab) return 'stay';
  if (routes.slice(0, -1).includes(tab)) return 'back';
  return routes.length > 1 ? 'clear' : 'replace';
}
