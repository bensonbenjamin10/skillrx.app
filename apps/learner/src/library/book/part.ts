import type { CoveringNote, LibraryCounts, LibraryNoteRow, LibraryPart } from '@skillrx/contracts';
import { countOf, filtered, shows, type Show } from './show';

/**
 * A part as one flat list (boards PartPhone, PartPhoneShort), so a part of 117 chapters can be drawn in two goes: a
 * section's head, then its rows (notes; a chapter another chapter's note covers, opening that note; other chapters with
 * no note joined into one quiet run), then the next section. Under a filter runs and covered chapters hide (a covered
 * chapter is a chapter, not a note: its note shows in its own chapter), as do rows that do not match and sections left
 * with nothing.
 */
export type PartItem =
  | { kind: 'section'; key: string; number: number; title: string; line: string }
  | { kind: 'note'; key: string; note: LibraryNoteRow }
  | { kind: 'run'; key: string; from: number; to: number; chapters: { number: number; title: string }[] }
  | { kind: 'covered'; key: string; number: number; title: string; by: CoveringNote };

/** A section's count: its notes, or how many the filter leaves ("5 notes"); one with none yet says so. */
export function sectionLine(c: LibraryCounts, s: Show): string {
  const n = countOf(c, s);
  return c.notes === 0 ? 'No notes yet' : `${n} ${n === 1 ? 'note' : 'notes'}`;
}

/** "Ch 120–121 · no notes yet"; a lone chapter shows its title. */
export const runLine = (r: { from: number; to: number; chapters: { title: string }[] }): string =>
  r.from === r.to ? `Ch ${r.from} · ${r.chapters[0]?.title ?? ''}` : `Ch ${r.from}–${r.to} · no notes yet`;

function bodyOf(chapters: LibraryPart['chapters'], s: Show): PartItem[] {
  const out: PartItem[] = [];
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
    for (const note of kept) out.push({ kind: 'note', key: note.slug, note });
  }
  close();
  return out;
}

export function partItems(part: LibraryPart, s: Show): PartItem[] {
  if (part.sections.length === 0) return bodyOf(part.chapters, s);
  // Chapters that sit in no section of a sectioned part come first, as the book prints them.
  const out = bodyOf(part.chapters.filter((c) => c.section === null), s);
  for (const sec of part.sections) {
    const body = bodyOf(part.chapters.filter((c) => c.section === sec.number), s);
    if (body.length === 0 && filtered(s)) continue;
    out.push({ kind: 'section', key: `sec-${sec.number}`, number: sec.number, title: sec.title, line: sectionLine(sec.counts, s) }, ...body);
  }
  return out;
}

