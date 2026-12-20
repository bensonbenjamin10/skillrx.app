import type { LibraryHome, LibraryNoteRow, LibraryPart, Today } from '@skillrx/contracts';
import { keepLoad, lastLoad } from '../../states/lastLoad';
import type { Metered } from '../../meter/limitView';
import type { TodayData } from '../../today/useToday';

/**
 * Which notes billing meters for this doctor (R1-186, `LibraryNoteRow.metered`), slug by slug, as the Library's rows last
 * said: Home's (`continue`, `stand.first`) and a part's. Kept in memory per doctor with what the tabs last showed
 * (`lastLoad`), so it is forgotten at sign-out and on a goal switch. The entry points whose data has no flag (Find's hits,
 * Saved) read it here; a slug no row has said is metered (`Metered`). Rows are kept as they load, before they draw, and
 * only from a load that is still wanted (`useTabLoad`'s `onData`), so a row and its own flag always agree.
 *
 * The taster is known from Today too (review MED-1): `/v1/today` flags it (`TodayTopic.taster`, server data), and the
 * limit screens read Today, so it opens from Find, Saved and the empty view before any row has named it. When a plan or
 * a grant ends (the meter leaves `unlimited`, `lastMeter`), every `false` its rows wrote is wrong, so the map is
 * forgotten but for the taster (review MED-2).
 */
const KEY = 'library:metered';
const TASTER = 'library:taster';

type Row = Pick<LibraryNoteRow, 'slug' | 'metered'>;
type Known = ReadonlyMap<string, boolean>;

export function keepMetered(who: string | null | undefined, rows: readonly Row[]): void {
  if (!who || rows.length === 0) return;
  const known = new Map(lastLoad<Known>(KEY, who) ?? []);
  for (const r of rows) known.set(r.slug, r.metered);
  keepLoad(KEY, who, known);
}

/** The topic Today flags as the taster (the session's or the next one), or null. */
export const tasterOf = (t: Pick<Today, 'session' | 'next'> | null | undefined): string | null =>
  [t?.session?.topic, t?.next].find((x) => x?.taster)?.slug ?? null;

/** Today's answer, as the limit screens read it: its taster is never metered. */
export function keepTaster(who: string | null | undefined, today: Pick<Today, 'session' | 'next'> | null): void {
  const slug = tasterOf(today);
  if (!who || !slug) return;
  keepLoad(TASTER, who, slug);
  keepMetered(who, [{ slug, metered: false }]);
}

/** The taster as Today last said, to the limit screens or to Today's own tab. */
const knownTaster = (who: string | null | undefined): string | null =>
  lastLoad<string>(TASTER, who) ?? tasterOf(lastLoad<TodayData>('today', who)?.today);

/** A plan or a grant ended: forget what its rows said, keeping only the taster, which is never metered. */
export function forgetMetered(who: string | null | undefined): void {
  if (!who) return;
  const taster = knownTaster(who);
  keepLoad<Known>(KEY, who, new Map(taster ? [[taster, false]] : []));
}

/**
 * This doctor's lookup: false for Today's taster (never metered, even where an older server's row defaults to true),
 * else billing's last word on a slug, or true when no row has said.
 */
export const meteredOf =
  (who: string | null | undefined): Metered =>
  (slug) =>
    slug !== knownTaster(who) && (lastLoad<Known>(KEY, who)?.get(slug) ?? true);

/** Home's rows that carry the flag: Continue reading and the first of "Where you stand". */
export const homeRows = (home: LibraryHome | null): Row[] => (home ? [...(home.continue ? [home.continue] : []), ...home.stand.first] : []);

/** A part's rows: every chapter's notes. */
export const partRows = (part: LibraryPart | null): Row[] => (part ? part.chapters.flatMap((c) => c.notes) : []);
