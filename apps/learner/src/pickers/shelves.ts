import type { ExamCalendar, PublicPreviewOptions } from '@skillrx/contracts';

export type PickSpecialty = PublicPreviewOptions['specialties'][number];
export type PickExam = PublicPreviewOptions['exams'][number];
export type Shelf = PickSpecialty['group'];

export const SHELF_NAME: Record<Shelf, string> = { medical: 'Medical', surgical: 'Surgical', diagnostic: 'Diagnostic and basic' };
const SHELVES: readonly Shelf[] = ['medical', 'surgical', 'diagnostic'];
/** A list longer than this gets its search (and the specialties' shelves); a shorter one is read at a glance. */
export const FIND_FROM = 8;
/** Exams show as chips up to this many; past it the first two, hers, and "All 6 exams". */
export const EXAM_CHIPS = 4;

export interface Group<T> {
  title: string;
  items: T[];
}

const words = (s: string): string[] => s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
/** Every word she typed starts a word of the name, or of one of the other names doctors use ("obg", "chest med"). */
export function matches(query: string, ...names: string[]): boolean {
  const has = names.flatMap(words);
  return words(query).every((w) => has.some((h) => h.startsWith(w)));
}

/** The specialties for a search and a shelf: the ones with notes first, then what is on the way, shelf by shelf. */
export function specialtyGroups(all: readonly PickSpecialty[], query: string, shelf: Shelf | null): Group<PickSpecialty>[] {
  const found = all
    .filter((s) => (!shelf || s.group === shelf) && matches(query, s.name, s.short, s.degree, ...s.names))
    .sort((a, b) => a.name.localeCompare(b.name));
  const ready = found.filter((s) => s.notes !== null && s.notes > 0);
  const rest = SHELVES.map((g) => ({ title: SHELF_NAME[g], items: found.filter((s) => s.group === g && !ready.includes(s)) }));
  return [{ title: 'Notes ready', items: ready }, ...rest].filter((g) => g.items.length > 0);
}

/** "545 notes", "On the way", or nothing where the server did not say. */
export const notesLabel = (s: Pick<PickSpecialty, 'notes'>): string => (s.notes === null ? '' : s.notes === 0 ? 'On the way' : `${s.notes} ${s.notes === 1 ? 'note' : 'notes'}`);

/** How a doctor types a country in a search. Words to find by only: what is shown is the server's name. */
const SHORT_COUNTRY: Record<string, string[]> = { 'United States': ['US', 'USA', 'America'], 'United Kingdom': ['UK', 'GB', 'Britain'] };

/** The exams for a search, by the country they lead to, in the stage's own order. */
export function examGroups(all: readonly PickExam[], query: string): Group<PickExam>[] {
  const groups: Group<PickExam>[] = [];
  for (const e of all) {
    if (!matches(query, e.name, e.country, ...(SHORT_COUNTRY[e.country] ?? []))) continue;
    const g = groups.find((x) => x.title === e.country);
    if (g) g.items.push(e);
    else groups.push({ title: e.country, items: [e] });
  }
  return groups;
}

/** The exams shown as chips: all of a short list, else the first two and hers. */
export function examChips(ids: readonly string[], chosen: string | null): string[] {
  if (ids.length <= EXAM_CHIPS) return [...ids];
  const first = ids.slice(0, 2);
  return chosen && !first.includes(chosen) && ids.includes(chosen) ? [...first, chosen] : first;
}

/** What the rail writes under the month the server suggests. */
export function usualLabel(e: { calendar: ExamCalendar; announcedDate: string | null } | undefined): string {
  if (e?.announcedDate) return 'Set';
  return e?.calendar.kind === 'rolling' ? 'Rx’s pick' : 'Usual';
}
