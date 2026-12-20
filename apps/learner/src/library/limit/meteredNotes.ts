import type { LibraryHome, LibraryNoteRow, LibraryPart } from '@skillrx/contracts';
import { keepLoad, lastLoad } from '../../states/lastLoad';
import type { Metered } from '../../meter/limitView';

/**
 * Which notes billing meters for this doctor (R1-186, `LibraryNoteRow.metered`), slug by slug, as the Library's rows last
 * said: Home's (`continue`, `stand.first`) and a part's. Kept in memory per doctor with what the tabs last showed
 * (`lastLoad`), so it is forgotten at sign-out and on a goal switch. The entry points whose data has no flag (Find's hits,
 * Saved) read it here; a slug no row has said is metered (`Metered`). Rows are kept as they load, before they draw, so a
 * row and its own flag always agree. Every load says again (after a plan or a grant, the Library loads again).
 */
const KEY = 'library:metered';

type Row = Pick<LibraryNoteRow, 'slug' | 'metered'>;

export function keepMetered(who: string | null | undefined, rows: readonly Row[]): void {
  if (!who || rows.length === 0) return;
  const known = new Map(lastLoad<ReadonlyMap<string, boolean>>(KEY, who) ?? []);
  for (const r of rows) known.set(r.slug, r.metered);
  keepLoad(KEY, who, known);
}

/** This doctor's lookup: billing's last word on a slug, or true when no row has said. */
export const meteredOf =
  (who: string | null | undefined): Metered =>
  (slug) =>
    lastLoad<ReadonlyMap<string, boolean>>(KEY, who)?.get(slug) ?? true;

/** Home's rows that carry the flag: Continue reading and the first of "Where you stand". */
export const homeRows = (home: LibraryHome | null): Row[] => (home ? [...(home.continue ? [home.continue] : []), ...home.stand.first] : []);

/** A part's rows: every chapter's notes. */
export const partRows = (part: LibraryPart | null): Row[] => (part ? part.chapters.flatMap((c) => c.notes) : []);
