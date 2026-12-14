import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { z } from 'zod';
import { BookContentsFile, contentsChapters } from '../book-contents';
import { LibraryContents } from '../library-book';
import { nearestNotes } from '../library-find';

/** For tests only (it reads a file): the real contents of Harrison's 21e as a Library contents answer. */
const here = dirname(fileURLToPath(import.meta.url));
export const file21e = BookContentsFile.parse(JSON.parse(readFileSync(join(here, '../../../../content/medicine/harrisons-21e.contents.json'), 'utf8')));

export interface FixtureNote {
  slug: string;
  title: string;
  chapter: number;
  aliases?: string[];
}

/** A few notes on the real book (titles are ours, as on the boards; none is medical content). */
export const NOTES: FixtureNote[] = [
  { slug: 'fever-of-unknown-origin', title: 'Fever of unknown origin', chapter: 20, aliases: ['FUO', 'PUO'] },
  { slug: 'community-acquired-pneumonia', title: 'Community-acquired pneumonia', chapter: 126 },
  { slug: 'hospital-acquired-pneumonia', title: 'Hospital-acquired pneumonia', chapter: 126 },
  { slug: 'infective-endocarditis', title: 'Infective endocarditis', chapter: 128 },
  { slug: 'septic-arthritis', title: 'Septic arthritis', chapter: 130 },
  { slug: 'c-difficile-infection', title: 'C. difficile infection', chapter: 134 },
  { slug: 'acute-meningitis', title: 'Acute meningitis', chapter: 138 },
  { slug: 'staphylococcal-infections', title: 'Staphylococcal infections', chapter: 147 },
  { slug: 'streptococcal-infections', title: 'Streptococcal infections', chapter: 148 },
  { slug: 'acute-kidney-injury', title: 'Acute kidney injury', chapter: 310, aliases: ['AKI', 'Acute renal failure'] },
  { slug: 'diabetic-ketoacidosis', title: 'Diabetic ketoacidosis', chapter: 405, aliases: ['DKA'] },
];

/** The answer before it is parsed, for a test to break. */
export type RawContents = z.input<typeof LibraryContents>;

/** The contents answer for a contents file with these notes (in book order), built as the server builds it. */
export function contentsOf(notes: FixtureNote[], file: BookContentsFile = file21e, edit: (raw: RawContents) => void = () => undefined): LibraryContents {
  const rows = contentsChapters(file);
  const near = nearestNotes(rows, notes);
  const raw: RawContents = {
    hash: 'test',
    book: { slug: file.slug, title: "Harrison's Principles of Internal Medicine", edition: '21st edition', shortLabel: "Harrison's 21e" },
    parts: file.parts.map((p) => ({
      number: p.number,
      title: p.title,
      sections: (p.sections ?? []).map((s) => ({ number: s.number, title: s.title, from: s.chapters[0]!.number, to: s.chapters[s.chapters.length - 1]!.number })),
    })),
    chapters: rows.map((c) => ({ number: c.number, title: c.title, part: c.part, section: c.section, pages: { from: c.pageFrom, to: c.pageTo }, nearest: near.get(c.number) ?? null })),
    notes: notes.map((n) => ({ slug: n.slug, title: n.title, chapter: n.chapter, aliases: n.aliases ?? [], highYield: true, checks: 3 })),
  };
  edit(raw);
  return LibraryContents.parse(raw);
}

export const contents21e = contentsOf(NOTES);
