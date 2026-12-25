import { z } from 'zod';
import { Slug } from './content-blocks';

/**
 * A book's numbered contents as a reviewed file in the repo (`content/<subject>/<book>.contents.json`, R1-61, R1-93):
 * every part, section and chapter with its number, its printed title and the page it starts on. It is read by a
 * script from the publisher's own contents and checked by a person, never typed from a summary. The admin import
 * (R1-94) writes it to the database; nothing else creates the parts and sections of a book.
 *
 * Pure: the learner app imports this package, so nothing here may reach for a Node module (the hash of
 * {@link canonicalContents} is taken by the server and by the content validator, over the same string).
 */
export const BOOK_CONTENTS_SCHEMA = 1;
/** A part can be chosen "first" in Your weeks, which names it by its title (120 at most there). */
export const PART_TITLE_MAX = 120;
const TITLE_MAX = 300;

const Title = (max: number) => z.string().min(1).max(max);
const Page = z.number().int().min(1).max(99_999);

export const ContentsChapter = z
  .object({
    number: z.number().int().min(1).max(9_999),
    title: Title(TITLE_MAX),
    startPage: Page,
    /** Only where the rule "the page before the next chapter starts" is wrong for this chapter. */
    endPage: Page.optional(),
  })
  .strict();
export type ContentsChapter = z.infer<typeof ContentsChapter>;

const Chapters = z.array(ContentsChapter).min(1).max(2_000);
const ContentsSection = z.object({ number: z.number().int().min(1).max(999), title: Title(TITLE_MAX), chapters: Chapters }).strict();

/** A part holds sections or chapters, never both and never neither. */
const ContentsPart = z
  .object({
    number: z.number().int().min(1).max(999),
    title: Title(PART_TITLE_MAX),
    sections: z.array(ContentsSection).min(1).max(200).optional(),
    chapters: Chapters.optional(),
  })
  .strict()
  .refine((p) => (p.sections === undefined) !== (p.chapters === undefined), { message: 'a part holds sections or chapters, one of the two' });

export const BookContentsFile = z
  .object({
    schema: z.literal(BOOK_CONTENTS_SCHEMA),
    /** The book's slug: the file is `<slug>.contents.json`. */
    slug: Slug,
    /**
     * False: the start pages are placeholders, not read from the print (every one may be 1). It must say what the book's
     * own `pagesVerified` says. Left out: they are the print's.
     */
    pagesVerified: z.literal(false).optional(),
    counts: z.object({ parts: z.number().int().positive(), chapters: z.number().int().positive() }).strict(),
    /** Where the file was read from, for whoever checks it again. Free form; not imported. */
    source: z.record(z.string(), z.unknown()),
    /** Who checked it against the print, and which chapters. Null until a person has. Not imported. */
    verification: z.record(z.string(), z.unknown()).nullable(),
    parts: z.array(ContentsPart).min(1).max(200),
    /** Online-only items (videos, atlases): they have no pages and are not imported. */
    online: z.array(z.object({ id: z.string().min(1).max(20), title: Title(TITLE_MAX) }).strict()).max(500).default([]),
  })
  .strict();
export type BookContentsFile = z.infer<typeof BookContentsFile>;

/** A chapter as the import writes it. */
export interface ContentsRow {
  number: number;
  title: string;
  part: number;
  /** Null in a part that has no sections. */
  section: number | null;
  pageFrom: number;
  /** Null for the book's last chapter, which is open-ended, unless the file gives its end. */
  pageTo: number | null;
}

const sectionsOf = (p: BookContentsFile['parts'][number]): Array<{ number: number | null; chapters: ContentsChapter[] }> =>
  p.sections ?? [{ number: null, chapters: p.chapters ?? [] }];

/**
 * Every chapter in the file's order, with the part and section it sits in and its pages: it starts where the file
 * says, and ends where the file says or, failing that, on the page before the next chapter starts (never before its
 * own first page).
 */
export function contentsChapters(file: BookContentsFile): ContentsRow[] {
  const flat = file.parts.flatMap((p) => sectionsOf(p).flatMap((s) => s.chapters.map((c) => ({ c, part: p.number, section: s.number }))));
  return flat.map(({ c, part, section }, i) => {
    const next = flat[i + 1]?.c.startPage;
    return { number: c.number, title: c.title, part, section, pageFrom: c.startPage, pageTo: c.endPage ?? (next === undefined ? null : Math.max(c.startPage, next - 1)) };
  });
}

export interface ContentsIssue {
  path: string;
  message: string;
}

const tidy = (s: string): boolean => s === s.trim() && !/\s{2,}/.test(s);

/**
 * What the schema cannot say, each as a place and a sentence. Empty: the file can be imported.
 *
 * - Parts are numbered 1, 2, 3… in order; so are the sections inside a part; so are the chapters across the whole book.
 * - Start pages rise from chapter to chapter (no two chapters start on one page), unless `pagesVerified` is false.
 * - An end page, where given, is not before the chapter's start nor after the next chapter's start.
 * - `counts` says what the file holds.
 * - Names have no stray spaces.
 */
export function contentsIssues(file: BookContentsFile): ContentsIssue[] {
  const issues: ContentsIssue[] = [];
  const say = (path: string, message: string) => issues.push({ path, message });

  file.parts.forEach((p, i) => {
    const at = `parts[${i}]`;
    if (p.number !== i + 1) say(`${at}.number`, `part ${p.number} should be part ${i + 1}: parts are numbered in order with no gap`);
    if (!tidy(p.title)) say(`${at}.title`, 'stray spaces in the name');
    (p.sections ?? []).forEach((s, j) => {
      if (s.number !== j + 1) say(`${at}.sections[${j}].number`, `section ${s.number} should be section ${j + 1} of part ${p.number}`);
      if (!tidy(s.title)) say(`${at}.sections[${j}].title`, 'stray spaces in the name');
    });
  });

  const flat = file.parts.flatMap((p) => sectionsOf(p).flatMap((s) => s.chapters));
  flat.forEach((c, i) => {
    const at = `chapter ${c.number}`;
    if (c.number !== i + 1) say(at, `the chapter in place ${i + 1} is numbered ${c.number}: chapters are numbered in order with no gap or repeat`);
    if (!tidy(c.title)) say(at, 'stray spaces in the name');
    const next = flat[i + 1];
    if (file.pagesVerified !== false && next && next.startPage <= c.startPage) say(at, `starts on page ${c.startPage}, and the next chapter starts on page ${next.startPage}: start pages must rise`);
    if (c.endPage !== undefined) {
      if (c.endPage < c.startPage) say(at, `ends on page ${c.endPage}, before it starts (${c.startPage})`);
      if (next && c.endPage > next.startPage) say(at, `ends on page ${c.endPage}, after the next chapter starts (${next.startPage})`);
    }
  });

  if (file.counts.parts !== file.parts.length) say('counts.parts', `says ${file.counts.parts}; the file holds ${file.parts.length}`);
  if (file.counts.chapters !== flat.length) say('counts.chapters', `says ${file.counts.chapters}; the file holds ${flat.length}`);
  return issues;
}

/** Keys sorted, no spaces, undefined left out: one string for one value, whatever order its keys were written in. */
export function canonicalString(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((v) => (v === undefined ? 'null' : canonicalString(v))).join(',')}]`;
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonicalString(v)}`).join(',')}}`;
}

/**
 * The string whose SHA-256 names a contents file: what the import's preview shows and the admin confirms. It covers
 * what is imported (the slug, the parts, sections and chapters, and `pagesVerified` where it is said), not the notes about where the file came from, so
 * recording a later check of the print does not change it.
 */
export const canonicalContents = (file: BookContentsFile): string => canonicalString({ schema: file.schema, slug: file.slug, pagesVerified: file.pagesVerified, parts: file.parts });
