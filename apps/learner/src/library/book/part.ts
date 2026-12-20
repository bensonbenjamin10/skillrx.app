import type { CoveringNote, LibraryCounts, LibraryNoteRow, LibraryPart } from '@skillrx/contracts';
import { countOf, emptySections, filtered, shows, type Show } from './show';

/**
 * A part as one flat list (boards LibPart*, LibStates; rules 2, 4 and 6), so a part of 117 chapters can be windowed:
 * a section's head, then its card of rows (notes; a chapter with two or more notes heads them once; a chapter another
 * chapter's note covers, opening that note; other chapters with no note joined into one quiet run), then the next
 * section. Under a filter runs and covered chapters hide (a covered chapter is a chapter, not a note: its note shows
 * in its own chapter), rows that do not match hide, and sections left with nothing join one line ("Sections 3 and 4 ·
 * none to read").
 */
export type Place = 'only' | 'first' | 'mid' | 'last';
export type PartItem =
  | { kind: 'section'; key: string; number: number; title: string; line: string }
  | { kind: 'chapter'; key: string; place: Place; number: number; title: string; notes: number }
  | { kind: 'note'; key: string; place: Place; note: LibraryNoteRow; headed: boolean }
  | { kind: 'run'; key: string; place: Place; from: number; to: number; chapters: { number: number; title: string }[] }
  | { kind: 'covered'; key: string; place: Place; number: number; title: string; by: CoveringNote }
  | { kind: 'empty'; key: string; text: string };

type Placed = Extract<PartItem, { place: Place }>;
type Body = Placed extends infer T ? (T extends Placed ? Omit<T, 'place'> : never) : never;

/** "1 of 3 read", or under a filter what is left ("4 to read", "2 read"); a section with no notes yet says so, never "0 of 0 read". */
export function sectionLine(c: LibraryCounts, s: Show): string {
  if (c.notes === 0) return 'No notes yet';
  if (!filtered(s)) return `${s.hy ? c.highYieldRead : c.read} of ${s.hy ? c.highYield : c.notes} read`;
  const n = countOf(c, s);
  return s.pick === 'read' ? `${n} read` : s.pick === 'toRead' ? `${n} to read` : `${n} high yield`;
}

/** "Ch 120–121 · no notes yet"; a lone chapter shows its title. */
export const runLine = (r: { from: number; to: number; chapters: { title: string }[] }): string =>
  r.from === r.to ? `Ch ${r.from} · ${r.chapters[0]?.title ?? ''}` : `Ch ${r.from}–${r.to} · no notes yet`;

function bodyOf(chapters: LibraryPart['chapters'], s: Show): Body[] {
  const out: Body[] = [];
  let run: { from: number; to: number; chapters: { number: number; title: string }[] } | null = null;
  const close = () => {
    if (run && !filtered(s)) out.push({ kind: 'run', key: `run-${run.from}`, ...run });
    run = null;
  };
  for (const ch of chapters) {
    if (ch.notes.length === 0 && ch.coveredBy) {
      close();
      if (!filtered(s)) out.push({ kind: 'covered', key: `cov-${ch.number}`, number: ch.number, title: ch.title, by: ch.coveredBy });
      continue;
    }
    if (ch.notes.length === 0) {
      if (!run) run = { from: ch.number, to: ch.number, chapters: [] };
      run.to = ch.number;
      run.chapters.push({ number: ch.number, title: ch.title });
      continue;
    }
    close();
    const kept = ch.notes.filter((n) => shows(s, n));
    if (kept.length === 0) continue;
    const headed = ch.notes.length > 1;
    if (headed) out.push({ kind: 'chapter', key: `ch-${ch.number}`, number: ch.number, title: ch.title, notes: ch.notes.length });
    for (const note of kept) out.push({ kind: 'note', key: note.slug, note, headed });
  }
  close();
  return out;
}

const placed = (body: Body[]): PartItem[] =>
  body.map((b, i) => ({ ...b, place: body.length === 1 ? 'only' : i === 0 ? 'first' : i === body.length - 1 ? 'last' : 'mid' }) as PartItem);

export function partItems(part: LibraryPart, s: Show): PartItem[] {
  if (part.sections.length === 0) return placed(bodyOf(part.chapters, s));
  const out: PartItem[] = [];
  let quiet: number[] = [];
  const flush = () => {
    if (quiet.length) out.push({ kind: 'empty', key: `empty-${quiet[0]}`, text: emptySections(quiet, s) });
    quiet = [];
  };
  // Chapters that sit in no section of a sectioned part come first, as the book prints them.
  const loose = bodyOf(part.chapters.filter((c) => c.section === null), s);
  if (loose.length) out.push(...placed(loose));
  for (const sec of part.sections) {
    const body = bodyOf(part.chapters.filter((c) => c.section === sec.number), s);
    if (body.length === 0 && filtered(s)) {
      quiet.push(sec.number);
      continue;
    }
    flush();
    out.push({ kind: 'section', key: `sec-${sec.number}`, number: sec.number, title: sec.title, line: sectionLine(sec.counts, s) });
    out.push(...placed(body));
  }
  flush();
  return out;
}

/** Where a section's head sits in the list (the drawer's jump, "You're here"). */
export const sectionIndex = (items: PartItem[], n: number): number => items.findIndex((i) => i.kind === 'section' && i.number === n);
