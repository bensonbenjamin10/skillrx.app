import { BookContentsFile, CONTENTS_PREVIEW_ROWS } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { baseString, importWarnings, nothingToImport, planImport, previewChapters, type StoredContents, type StoredNote, targetChapters } from './contents-import';

/** A small book: part 1 has two sections, part 2 has chapters only. */
const file = (over: (f: BookContentsFile) => void = () => undefined): BookContentsFile => {
  const f = BookContentsFile.parse({
    schema: 1,
    slug: 'small-book',
    counts: { parts: 2, chapters: 5 },
    source: {},
    verification: null,
    parts: [
      {
        number: 1,
        title: 'Foundations',
        sections: [
          { number: 1, title: 'Basics', chapters: [{ number: 1, title: 'One', startPage: 1 }, { number: 2, title: 'Two', startPage: 11 }] },
          { number: 2, title: 'More', chapters: [{ number: 3, title: 'Three', startPage: 21 }] },
        ],
      },
      { number: 2, title: 'Infectious Diseases', chapters: [{ number: 4, title: 'Four', startPage: 31 }, { number: 5, title: 'Five', startPage: 41 }] },
    ],
  });
  over(f);
  return f;
};
const empty: StoredContents = { parts: [], sections: [], chapters: [] };
/** The stored state after importing `f` over nothing. */
const after = (f: BookContentsFile): StoredContents => ({
  parts: f.parts.map((p) => ({ number: p.number, title: p.title })),
  sections: f.parts.flatMap((p) => (p.sections ?? []).map((s) => ({ part: p.number, number: s.number, title: s.title }))),
  chapters: targetChapters(f),
});
const note = (over: Partial<StoredNote>): StoredNote => ({ slug: 'a-note', chapter: 4, kind: 'live', chapterTitle: 'Four', pageFrom: 31, pageTo: 35, alsoCovers: [], ...over });

describe('the import of a book’s contents, decided in one place (R1-94)', () => {
  it('a first import adds every part, section and chapter, each chapter under its printed part name, the last one open-ended', () => {
    const plan = planImport(empty, file());
    expect(plan.counts).toEqual({ parts: { total: 2, added: 2, changed: 0 }, sections: { total: 2, added: 2, changed: 0 }, chapters: { total: 5, added: 5, changed: 0 }, kept: 0 });
    expect(plan.chapters.add.map((c) => [c.number, c.part, c.partNumber, c.section, c.pageFrom, c.pageTo])).toEqual([
      [1, 'Foundations', 1, 1, 1, 10],
      [2, 'Foundations', 1, 1, 11, 20],
      [3, 'Foundations', 1, 2, 21, 30],
      [4, 'Infectious Diseases', 2, null, 31, 40],
      [5, 'Infectious Diseases', 2, null, 41, null],
    ]);
    expect(nothingToImport(plan)).toBe(false);
  });

  it('the same file again changes nothing', () => {
    const plan = planImport(after(file()), file());
    expect(nothingToImport(plan)).toBe(true);
    expect(plan.counts.chapters).toEqual({ total: 5, added: 0, changed: 0 });
  });

  it('names what changes: a renamed part and section, a chapter’s title, pages, part or section', () => {
    const stored = after(file());
    const next = file((f) => {
      f.parts[1]!.title = 'Infections';
      f.parts[0]!.sections![1]!.title = 'Further';
      f.parts[0]!.sections![0]!.chapters[1]!.startPage = 12;
    });
    const plan = planImport(stored, next);
    expect(plan.parts.rename).toEqual([{ number: 2, title: 'Infections', was: 'Infectious Diseases' }]);
    expect(plan.sections.rename).toEqual([{ part: 1, number: 2, title: 'Further', was: 'More' }]);
    // Chapter 1 ends a page later, chapter 2 starts a page later, chapters 4 and 5 take the part's new name.
    expect(plan.chapters.change.map((c) => c.after.number)).toEqual([1, 2, 4, 5]);
    expect(plan.chapters.add).toEqual([]);
  });

  it('never removes: a stored part, section or chapter the file does not name is kept and said', () => {
    const stored = after(file());
    stored.parts.push({ number: 3, title: 'Old part' });
    stored.sections.push({ part: 2, number: 1, title: 'Old section' });
    stored.chapters.push({ number: 9, title: 'Nine', part: null, partNumber: null, section: null, pageFrom: 90, pageTo: 99 });
    const plan = planImport(stored, file());
    expect(nothingToImport(plan)).toBe(true);
    expect(plan.kept).toEqual({ parts: [3], sections: [{ part: 2, number: 1 }], chapters: [9] });
    expect(plan.counts.kept).toBe(1);
    expect(importWarnings(file(), plan, []).map((w) => [w.kind, w.chapter])).toEqual([['notInFile', null], ['notInFile', null], ['notInFile', 9]]);
    // Many chapters the file does not name make one line, not one each.
    for (let n = 10; n < 30; n++) stored.chapters.push({ number: n, title: `C${n}`, part: null, partNumber: null, section: null, pageFrom: n * 10, pageTo: n * 10 + 9 });
    const many = importWarnings(file(), planImport(stored, file()), []);
    expect(many).toHaveLength(3);
    expect(many[2]!.message).toBe('Chapters 9, 10, 11, 12, 13, 14, 15, 16 and 13 more are stored and not in the file. They stay as they are, and can no longer be changed one at a time once this book is imported.');
  });

  it('the stored state has one fingerprint whatever order its rows are read in, and another once anything differs', () => {
    const a = after(file());
    const b: StoredContents = { parts: [...a.parts].reverse(), sections: [...a.sections].reverse(), chapters: [...a.chapters].reverse() };
    const notes = [note({}), note({ slug: 'b-note', kind: 'draft' })];
    expect(baseString(b, [...notes].reverse())).toBe(baseString(a, notes));
    // The notes are part of it: the warnings an admin read are still the warnings when they confirm.
    expect(baseString(a, [note({ pageTo: 36 }), notes[1]!])).not.toBe(baseString(a, notes));
    expect(baseString(a, [notes[0]!])).not.toBe(baseString(a, notes));
    for (const change of [
      (s: StoredContents) => (s.chapters[0]!.pageTo = 9),
      (s: StoredContents) => (s.chapters[3]!.part = 'infectious diseases'),
      (s: StoredContents) => (s.parts[0]!.title = 'Foundation'),
      (s: StoredContents) => (s.sections[0]!.title = 'Basic'),
      (s: StoredContents) => (s.chapters[2]!.section = 1),
    ]) {
      const c = structuredClone(a);
      change(c);
      expect(baseString(c, notes)).not.toBe(baseString(a, notes));
    }
  });

  it('warns when a part’s name is no longer any part’s name; not of a first name, nor of a chapter that moves between parts that remain', () => {
    const stored: StoredContents = {
      parts: [],
      sections: [],
      chapters: [
        { number: 4, title: 'Four', part: 'Infectious diseases', partNumber: null, section: null, pageFrom: 31, pageTo: 40 },
        { number: 5, title: 'Five', part: 'Infectious diseases', partNumber: null, section: null, pageFrom: 41, pageTo: null },
        { number: 1, title: 'One', part: null, partNumber: null, section: null, pageFrom: 1, pageTo: 10 },
      ],
    };
    expect(importWarnings(file(), planImport(stored, file()), [])).toEqual([
      { kind: 'partRenamed', chapter: null, topic: null, message: 'No part is called "Infectious diseases" any more: chapters 4 and 5 go to "Infectious Diseases". A doctor who chose to read "Infectious diseases" first loses that choice.' },
    ]);
    // Chapter 3 moves from "Foundations" to "Infectious Diseases": both parts remain, so no one's choice is lost.
    const moved = file((f) => {
      const [three] = f.parts[0]!.sections!.splice(1, 1);
      f.parts[1]!.chapters!.unshift(three!.chapters[0]!);
    });
    const plan = planImport(after(file()), moved);
    expect(plan.chapters.change.map((c) => [c.after.number, c.before.part, c.after.part, c.after.section])).toEqual([[3, 'Foundations', 'Infectious Diseases', null]]);
    expect(importWarnings(moved, plan, [])).toEqual([{ kind: 'notInFile', chapter: null, topic: null, message: 'Section 2 of part 1 is stored and is not in the file. It stays.' }]);
  });

  it('warns of a live note or a draft written from pages outside its chapter’s new pages, or under its old name', () => {
    const plan = planImport(empty, file());
    const w = importWarnings(file(), plan, [
      note({}),
      note({ slug: 'b-note', kind: 'draft', pageFrom: 25, pageTo: 33 }),
      note({ slug: 'c-note', chapter: 5, chapterTitle: 'five', pageFrom: 41, pageTo: 5000 }),
      note({ slug: 'd-note', chapter: 5, chapterTitle: 'Five', pageFrom: 39, pageTo: null }),
      note({ slug: 'e-note', chapter: 77 }),
    ]);
    expect(w.map((x) => [x.kind, x.chapter, x.topic])).toEqual([
      ['notePages', 4, 'b-note'],
      // The last chapter is open-ended: no page is past its end, but its name still differs.
      ['noteChapterTitle', 5, 'c-note'],
      ['notePages', 5, 'd-note'],
    ]);
    expect(w[0]!.message).toBe(
      'The draft of b-note was written from pages 25–33, outside chapter 4\'s pages (31–40). It keeps working; replace it from the repo and sign it off again so its trust line names the right pages.',
    );
    expect(w[1]!.message).toContain('The live note c-note was written under the chapter\'s old name "five" (now "Five").');
  });

  it('the preview lists every chapter with notes whatever happens to it, then the changed and the new, capped', () => {
    const big = file((f) => {
      const more = Array.from({ length: 100 }, (_, i) => ({ number: 6 + i, title: `Chapter ${6 + i}`, startPage: 51 + i * 10 }));
      f.parts[1]!.chapters!.push(...more);
      f.counts.chapters = 105;
    });
    const stored = after(file());
    stored.chapters[0]!.title = 'one';
    const notes = [note({ chapter: 4 }), note({ chapter: 4, slug: 'z', kind: 'draft' }), note({ chapter: 2, slug: 'y' })];
    const plan = planImport(stored, big);
    const { chapters, more } = previewChapters(stored, big, plan, notes);
    // Chapters 2 and 4 have notes (4 is unchanged, and still listed); then the changed (1, and 5 which now has an end), then new ones.
    expect(chapters.slice(0, 4).map((c) => [c.number, c.notes.live, c.notes.drafts])).toEqual([[2, 1, 0], [4, 1, 1], [1, 0, 0], [5, 0, 0]]);
    expect(chapters[1]!.before).toEqual(chapters[1]!.after);
    expect(chapters[2]!.before!.title).toBe('one');
    expect(chapters[4]!.before).toBeNull();
    expect(chapters).toHaveLength(2 + CONTENTS_PREVIEW_ROWS);
    expect(more).toBe(102 - CONTENTS_PREVIEW_ROWS);
  });
});
