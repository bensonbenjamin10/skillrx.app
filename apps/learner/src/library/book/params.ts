import { SHOW_ALL, type Show } from './show';

/**
 * Home, a part and a filter are URLs on the web (rule 8: /library/part/5?show=to-read&hy=1), so Back, a reload and a
 * shared link keep them. Anything the app does not know reads as All.
 */
export function showFrom(params: { show?: string | string[]; hy?: string | string[] }): Show {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const show = one(params.show);
  return { pick: show === 'to-read' ? 'toRead' : show === 'read' ? 'read' : SHOW_ALL.pick, hy: one(params.hy) === '1' };
}

/** The query for a choice: nothing for All, so Home's own URL stays /library. */
export function showParams(s: Show): { show?: string; hy?: string } {
  return { ...(s.pick === 'toRead' ? { show: 'to-read' } : s.pick === 'read' ? { show: 'read' } : null), ...(s.hy ? { hy: '1' } : null) };
}

/** A part's number from its URL; null for anything that is not one (the page then says the part was not found). */
export function partFrom(v: string | string[] | undefined): number | null {
  const s = Array.isArray(v) ? v[0] : v;
  if (s === undefined || !/^(0|[1-9]\d{0,2})$/.test(s)) return null;
  return Number(s);
}
