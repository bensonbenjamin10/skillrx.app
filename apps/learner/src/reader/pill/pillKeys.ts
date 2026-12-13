import { arrowTo } from './pillFit';

/**
 * The web: the arrow keys move along the pill's actions, as in any toolbar (rule 25). `id`: the pill's element.
 * Returns the way to stop.
 */
export function watchArrows(id: string): () => void {
  const pill = typeof document === 'undefined' ? null : document.getElementById(id);
  if (!pill) return () => undefined;
  const onKey = (e: KeyboardEvent) => {
    const actions = Array.from(pill.querySelectorAll<HTMLElement>('[role="button"]'));
    const from = actions.indexOf(document.activeElement as HTMLElement);
    if (from < 0) return;
    const to = arrowTo(actions.length, from, e.key);
    if (to === from) return;
    e.preventDefault();
    actions[to]?.focus();
  };
  pill.addEventListener('keydown', onKey);
  return () => pill.removeEventListener('keydown', onKey);
}
