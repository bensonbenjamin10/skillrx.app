import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { BookContentsFile, canonicalContents, contentsChapters, contentsIssues } from './book-contents';

const here = dirname(fileURLToPath(import.meta.url));
const real = (): BookContentsFile => BookContentsFile.parse(JSON.parse(readFileSync(join(here, '../../../content/medicine/harrisons-21e.contents.json'), 'utf8')));

const ch = (number: number, startPage: number, more: object = {}) => ({ number, title: `Chapter ${number}`, startPage, ...more });
/** A small book: part 1 has two sections (chapters 1-2, 3), part 2 has chapters 4-5 and no sections. */
const small = (): BookContentsFile =>
  BookContentsFile.parse({
    schema: 1,
    slug: 'small-book',
    counts: { parts: 2, chapters: 5 },
    source: {},
    verification: null,
    parts: [
      { number: 1, title: 'First Part', sections: [{ number: 1, title: 'One', chapters: [ch(1, 1), ch(2, 10)] }, { number: 2, title: 'Two', chapters: [ch(3, 20)] }] },
      { number: 2, title: 'Second Part', chapters: [ch(4, 30), ch(5, 44)] },
    ],
  });
const messages = (f: BookContentsFile) => contentsIssues(f).map((i) => `${i.path}: ${i.message}`);

describe('the contents file of a book', () => {
  it("Harrison's 21e passes: 20 parts, 58 sections, 492 chapters, the last one open-ended", () => {
    const file = real();
    expect(contentsIssues(file)).toEqual([]);
    const rows = contentsChapters(file);
    expect(file.parts).toHaveLength(20);
    expect(file.parts.flatMap((p) => p.sections ?? [])).toHaveLength(58);
    expect(rows).toHaveLength(492);
    expect(rows.map((r) => r.number)).toEqual(Array.from({ length: 492 }, (_, i) => i + 1));
    expect(rows.at(-1)).toMatchObject({ number: 492, part: 20, section: null, pageFrom: 3851, pageTo: null });
    expect(file.online).toHaveLength(35);
  });

  it('gives the pilot chapters the pages Benson checked against his print', () => {
    const by = new Map(contentsChapters(real()).map((r) => [r.number, r] as const));
    expect(by.get(20)).toMatchObject({ title: 'Fever of Unknown Origin', part: 2, section: 2, pageFrom: 145, pageTo: 151 });
    expect(by.get(126)).toMatchObject({ part: 5, pageFrom: 1009, pageTo: 1019 });
    expect(by.get(128)).toMatchObject({ title: 'Infective Endocarditis', pageFrom: 1022, pageTo: 1033 });
    expect(by.get(310)).toMatchObject({ pageFrom: 2296, pageTo: 2308 });
    expect(by.get(404)).toMatchObject({ pageFrom: 3104, pageTo: 3119 });
    expect(by.get(405)).toMatchObject({ pageFrom: 3120, pageTo: 3128 });
  });

  it('lays chapters out with their part and section, each ending the page before the next starts', () => {
    expect(contentsChapters(small())).toEqual([
      { number: 1, title: 'Chapter 1', part: 1, section: 1, pageFrom: 1, pageTo: 9 },
      { number: 2, title: 'Chapter 2', part: 1, section: 1, pageFrom: 10, pageTo: 19 },
      { number: 3, title: 'Chapter 3', part: 1, section: 2, pageFrom: 20, pageTo: 29 },
      { number: 4, title: 'Chapter 4', part: 2, section: null, pageFrom: 30, pageTo: 43 },
      { number: 5, title: 'Chapter 5', part: 2, section: null, pageFrom: 44, pageTo: null },
    ]);
  });

  it('takes an end page the file gives, the page the next chapter starts on included, and for the last chapter too', () => {
    const f = small();
    f.parts[0]!.sections![0]!.chapters[1]!.endPage = 20;
    f.parts[1]!.chapters![1]!.endPage = 50;
    expect(contentsIssues(f)).toEqual([]);
    const rows = contentsChapters(f);
    expect(rows[1]!.pageTo).toBe(20);
    expect(rows[4]!.pageTo).toBe(50);
  });

  it('refuses a part with both sections and chapters, or with neither, and any key it does not know', () => {
    const base = { schema: 1, slug: 'x', counts: { parts: 1, chapters: 1 }, source: {}, verification: null };
    expect(BookContentsFile.safeParse({ ...base, parts: [{ number: 1, title: 'P', chapters: [ch(1, 1)], sections: [{ number: 1, title: 'S', chapters: [ch(1, 1)] }] }] }).success).toBe(false);
    expect(BookContentsFile.safeParse({ ...base, parts: [{ number: 1, title: 'P' }] }).success).toBe(false);
    expect(BookContentsFile.safeParse({ ...base, parts: [{ number: 1, title: 'P', chapters: [ch(1, 1, { pages: 3 })] }] }).success).toBe(false);
    expect(BookContentsFile.safeParse({ ...base, parts: [{ number: 1, title: 'P'.repeat(121), chapters: [ch(1, 1)] }] }).success).toBe(false);
    expect(BookContentsFile.safeParse({ ...base, parts: [{ number: 1, title: 'P', chapters: [ch(1, 1)] }] }).success).toBe(true);
  });

  it('names each broken rule once', () => {
    const edit = (f: (file: BookContentsFile) => void) => {
      const file = small();
      f(file);
      return messages(file);
    };
    expect(edit((f) => (f.parts[1]!.number = 3))).toEqual(['parts[1].number: part 3 should be part 2: parts are numbered in order with no gap']);
    expect(edit((f) => (f.parts[0]!.sections![1]!.number = 3))).toEqual(['parts[0].sections[1].number: section 3 should be section 2 of part 1']);
    expect(edit((f) => (f.parts[1]!.chapters![0]!.number = 5))).toEqual(['chapter 5: the chapter in place 4 is numbered 5: chapters are numbered in order with no gap or repeat']);
    expect(edit((f) => (f.parts[0]!.sections![1]!.chapters[0]!.startPage = 10))).toEqual(['chapter 2: starts on page 10, and the next chapter starts on page 10: start pages must rise']);
    expect(edit((f) => (f.parts[0]!.sections![0]!.chapters[0]!.endPage = 11))).toEqual(['chapter 1: ends on page 11, after the next chapter starts (10)']);
    expect(edit((f) => (f.parts[1]!.chapters![0]!.endPage = 29))).toEqual(['chapter 4: ends on page 29, before it starts (30)']);
    expect(edit((f) => (f.counts.chapters = 492))).toEqual(['counts.chapters: says 492; the file holds 5']);
    expect(edit((f) => (f.counts.parts = 3))).toEqual(['counts.parts: says 3; the file holds 2']);
    expect(edit((f) => (f.parts[0]!.title = 'First  Part'))).toEqual(['parts[0].title: stray spaces in the name']);
    expect(edit((f) => (f.parts[0]!.sections![0]!.title = ' One'))).toEqual(['parts[0].sections[0].title: stray spaces in the name']);
    expect(edit((f) => (f.parts[1]!.chapters![1]!.title = 'Chapter 5 '))).toEqual(['chapter 5: stray spaces in the name']);
  });

  it('has one canonical string whatever the order of its keys, that moves with what is imported and not with the notes about it', () => {
    const a = small();
    const b = BookContentsFile.parse(JSON.parse(JSON.stringify({ parts: a.parts, verification: { checkedBy: 'someone' }, source: { file: 'a.pdf' }, counts: a.counts, slug: a.slug, schema: 1 })));
    expect(canonicalContents(b)).toBe(canonicalContents(a));
    const c = small();
    c.parts[1]!.chapters![0]!.title = 'Chapter Four';
    expect(canonicalContents(c)).not.toBe(canonicalContents(a));
    expect(canonicalContents(a)).toContain('"slug":"small-book"');
  });
});

describe('a contents file whose pages are not verified', () => {
  it('may start every chapter on page 1; its numbering rules hold, and the mark is part of its hash', () => {
    const f = small();
    for (const c of f.parts.flatMap((p) => p.sections?.flatMap((s) => s.chapters) ?? p.chapters!)) c.startPage = 1;
    expect(messages(f).length).toBeGreaterThan(0);
    const marked = BookContentsFile.parse({ ...f, pagesVerified: false });
    expect(contentsIssues(marked)).toEqual([]);
    expect(contentsChapters(marked).map((r) => [r.pageFrom, r.pageTo])).toEqual([[1, 1], [1, 1], [1, 1], [1, 1], [1, null]]);
    expect(canonicalContents(marked)).not.toBe(canonicalContents(f));
    marked.parts[1]!.chapters![0]!.number = 9;
    expect(messages(marked).length).toBeGreaterThan(0);
    // A file cannot say its pages are verified: that is what leaving the mark out means.
    expect(BookContentsFile.safeParse({ ...f, pagesVerified: true }).success).toBe(false);
  });
});
