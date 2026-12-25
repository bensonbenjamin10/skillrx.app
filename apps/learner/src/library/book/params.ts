import { Slug } from '@skillrx/contracts';
import { SHOW_ALL, type Show } from './show';

/**
 * Home, a part and a filter are URLs on the web (/library/part/5?show=to-read&hy=1&short=1), so Back, a reload and a
 * shared link keep them. Anything the app does not know reads as All.
 */
export function showFrom(params: { show?: string | string[]; hy?: string | string[]; short?: string | string[] }): Show {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const show = one(params.show);
  return { pick: show === 'to-read' ? 'toRead' : show === 'read' ? 'read' : SHOW_ALL.pick, hy: one(params.hy) === '1', short: one(params.short) === '1' };
}

/** The query for a choice: nothing for All, so Home's own URL stays /library. */
export function showParams(s: Show): { show?: string; hy?: string; short?: string } {
  return { ...(s.pick === 'toRead' ? { show: 'to-read' } : s.pick === 'read' ? { show: 'read' } : null), ...(s.hy ? { hy: '1' } : null), ...(s.short ? { short: '1' } : null) };
}

/** The three, for a URL being changed: what a choice does not name is taken off it. */
export const showChange = (s: Show): { show?: string; hy?: string; short?: string } => ({ show: undefined, hy: undefined, short: undefined, ...showParams(s) });

/** The book an address names (/library/part/5?book=williams-gynecology-4e), in a subject with several; null for none. */
export function bookFrom(v: string | string[] | undefined): string | null {
  const s = Array.isArray(v) ? v[0] : v;
  return s !== undefined && Slug.safeParse(s).success ? s : null;
}

/** The query that names a book; nothing in a subject with one. */
export const bookParam = (slug: string | null): { book?: string } => (slug === null ? {} : { book: slug });

/** A part's number from its URL; null for anything that is not one (the page then says the part was not found). */
export function partFrom(v: string | string[] | undefined): number | null {
  const s = Array.isArray(v) ? v[0] : v;
  if (s === undefined || !/^(0|[1-9]\d{0,2})$/.test(s)) return null;
  return Number(s);
}
