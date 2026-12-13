import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { BookContentsFile, contentsChapters } from './book-contents';
import { LibraryContents, LibraryPartParams } from './library-book';
import { findInLibrary, findMarks, LibraryFound, nearestChapters, type FoundRow } from './library-find';
import { foldForFind, foldWithMap } from './library-fold';

const here = dirname(fileURLToPath(import.meta.url));
const file = BookContentsFile.parse(JSON.parse(readFileSync(join(here, '../../../content/medicine/harrisons-21e.contents.json'), 'utf8')));

/** A few notes on the real book (titles are ours, as on the boards; none is medical content). */
const NOTES: Array<{ slug: string; title: string; chapter: number; aliases?: string[] }> = [
  { slug: 'fever-of-unknown-origin', title: 'Fever of unknown origin', chapter: 20, aliases: ['FUO', 'PUO'] },
  { slug: 'community-acquired-pneumonia', title: 'Community-acquired pneumonia', chapter: 126 },
  { slug: 'hospital-acquired-pneumonia', title: 'Hospital-acquired pneumonia', chapter: 126 },
  { slug: 'infective-endocarditis', title: 'Infective endocarditis', chapter: 128 },
  { slug: 'septic-arthritis', title: 'Septic arthritis', chapter: 130 },
  { slug: 'c-difficile-infection', title: 'C. difficile infection', chapter: 134 },
  { slug: 'staphylococcal-infections', title: 'Staphylococcal infections', chapter: 147 },
  { slug: 'streptococcal-infections', title: 'Streptococcal infections', chapter: 148 },
  { slug: 'acute-kidney-injury', title: 'Acute kidney injury', chapter: 310, aliases: ['AKI', 'Acute renal failure'] },
  { slug: 'diabetic-ketoacidosis', title: 'Diabetic ketoacidosis', chapter: 405, aliases: ['DKA'] },
];

/** The contents answer for the real file with those notes, built as the server will build it. */
const contents = ((): LibraryContents => {
  const rows = contentsChapters(file);
  const withNotes = new Set(NOTES.map((n) => n.chapter));
  const near = nearestChapters(rows, withNotes);
  return LibraryContents.parse({
    hash: 'test',
    book: { slug: file.slug, title: "Harrison's Principles of Internal Medicine", edition: '21st edition', shortLabel: "Harrison's 21e" },
    parts: file.parts.map((p) => ({
      number: p.number,
      title: p.title,
      sections: (p.sections ?? []).map((s) => ({ number: s.number, title: s.title, from: s.chapters[0]!.number, to: s.chapters[s.chapters.length - 1]!.number })),
    })),
    chapters: rows.map((c) => {
      const to = near.get(c.number);
      return {
        number: c.number,
        title: c.title,
        part: c.part,
        section: c.section,
        pages: { from: c.pageFrom, ...(c.pageTo === null ? {} : { to: c.pageTo }) },
        nearest: to == null ? null : NOTES.find((n) => n.chapter === to)!.slug,
      };
    }),
    notes: NOTES.map((n) => ({ slug: n.slug, title: n.title, chapter: n.chapter, aliases: n.aliases ?? [], highYield: true, checks: 3 })),
  });
})();

const find = (q: string, part?: number) => LibraryFound.parse(findInLibrary(contents, q, part === undefined ? {} : { part }));
const label = (r: FoundRow) => (r.kind === 'note' ? r.slug : `ch${r.chapter}`);
const labels = (q: string, part?: number) => find(q, part).rows.map(label);

describe('folding what a doctor types', () => {
  it('drops case, accents and apostrophes, and turns dashes and punctuation into spaces', () => {
    expect(foldForFind('Guillain-Barré  Syndrome')).toBe('guillain barre syndrome');
    expect(foldForFind('Alzheimer’s Disease')).toBe('alzheimers disease');
    expect(foldForFind("Bell's palsy")).toBe('bells palsy');
    expect(foldForFind('Sjögren’s Syndrome')).toBe('sjogrens syndrome');
    expect(foldForFind('Health Care–Associated Infections')).toBe('health care associated infections');
    expect(foldForFind(' C. difficile, (CDI) ')).toBe('c difficile cdi');
    expect(foldForFind('Weißes Ærø')).toBe('weisses aero');
    expect(foldForFind('β-Thalassemia')).toBe('β thalassemia');
    expect(foldForFind('—’')).toBe('');
  });

  it('keeps the way back to the original', () => {
    const f = foldWithMap('Über–Ärzte');
    expect(f.text).toBe('uber arzte');
    expect(f.at).toHaveLength(f.text.length);
    expect('Über–Ärzte'.slice(f.at[5]!, f.end[9]!)).toBe('Ärzte');
  });
});

describe('Find in the Library, on Harrison’s 21e as printed', () => {
  it('the fixture is the whole book', () => {
    expect(contents.chapters).toHaveLength(492);
    expect(contents.parts).toHaveLength(20);
    expect(contents.chapters[491]!.pages.to).toBeUndefined();
  });

  it('nothing typed, or one letter, finds nothing', () => {
    for (const q of ['', '  ', 'a', '’', '1234567']) expect(find(q)).toEqual({ kind: 'empty', page: null, parts: [], sections: [], rows: [] });
  });

  it('a chapter number gives that chapter, then the chapters whose number starts with it', () => {
    expect(labels('310')).toEqual(['acute-kidney-injury']);
    for (const q of ['ch310', 'ch 310', 'Ch. 310', 'chapter 310']) expect(find(q)).toEqual(find('310'));
    expect(find('310').kind).toBe('number');
    expect(labels('13')).toEqual(['ch13', 'septic-arthritis', 'ch131', 'ch132', 'ch133', 'c-difficile-infection', 'ch135', 'ch136', 'ch137', 'ch138', 'ch139']);
    const three = labels('3');
    expect(three.slice(0, 12)).toEqual(['ch3', 'ch30', 'ch31', 'ch32', 'ch33', 'ch34', 'ch35', 'ch36', 'ch37', 'ch38', 'ch39', 'ch300']);
    expect(three).toHaveLength(1 + 10 + 100);
    expect(three).toContain('acute-kidney-injury');
    // A chapter with two notes is listed as both, in their order.
    expect(labels('126')).toEqual(['community-acquired-pneumonia', 'hospital-acquired-pneumonia']);
    expect(labels('0')).toEqual([]);
  });

  it('a page gives the chapter that holds it; bare digits past the last chapter are a page', () => {
    const page = find('p 2300');
    expect(page).toMatchObject({ kind: 'page', page: 2300, parts: [], sections: [] });
    expect(page.rows.map(label)).toEqual(['acute-kidney-injury']);
    for (const q of ['p2300', 'pp 2300', 'page 2300', 'P. 2300', '2300']) expect(find(q)).toEqual(page);
    expect(labels('p 1651')).toEqual(['ch211']);
    expect(labels('p 1650')).toEqual(['ch210']);
    // The last chapter's last page is not known: it holds every page from its first.
    expect(labels('p 3851')).toEqual(['ch492']);
    expect(labels('page 9000')).toEqual(['ch492']);
    // "ch" says a chapter was meant, so a number no chapter has finds nothing rather than a page.
    expect(find('ch 2300')).toMatchObject({ kind: 'number', rows: [] });
    expect(find('493')).toMatchObject({ kind: 'page', page: 493 });
    expect(find('492')).toMatchObject({ kind: 'number' });
  });

  it('"part 5" gives the part, then its sections', () => {
    const f = find('part 5');
    expect(f).toMatchObject({ kind: 'part', parts: [5], rows: [] });
    expect(f.sections).toHaveLength(19);
    expect(f.sections[15]).toEqual({ part: 5, number: 16 });
    expect(find('Part 1').sections).toEqual([]);
    expect(find('part 25')).toEqual({ kind: 'part', page: null, parts: [], sections: [], rows: [] });
  });

  it('names fold: possessives, accents and dashes are found as typed', () => {
    expect(labels('alzheimers')).toEqual(['ch431']);
    expect(labels("alzheimer's")).toEqual(['ch431']);
    expect(labels('bells palsy')).toEqual(['ch441']);
    expect(labels('sjogren')).toEqual(['ch361']);
    expect(labels('guillain barre')).toEqual(['ch447']);
    expect(labels('Guillain-Barré')).toEqual(['ch447']);
    // "Hodgkin’s Lymphoma" begins with what was typed, so it is ahead of "Non-Hodgkin’s Lymphoma".
    expect(labels('hodgkin')).toEqual(['ch109', 'ch108']);
    expect(labels('hodgkins')).toEqual(['ch109', 'ch108']);
  });

  it('a note is found by its title, by an alias, or through its printed chapter name', () => {
    expect(find('c difficile').rows).toEqual([{ kind: 'note', slug: 'c-difficile-infection', chapter: 134, part: 5, also: null, inChapter: false }]);
    expect(find('AKI').rows).toEqual([{ kind: 'note', slug: 'acute-kidney-injury', chapter: 310, part: 9, also: 'AKI', inChapter: false }]);
    // A name that matches is ahead of an alias that matches (chapter 313's printed name holds "renal failure").
    expect(find('renal fail').rows).toEqual([
      { kind: 'chapter', chapter: 313, part: 9 },
      { kind: 'note', slug: 'acute-kidney-injury', chapter: 310, part: 9, also: 'Acute renal failure', inChapter: false },
    ]);
    // The note is "Septic arthritis"; the book prints "Infectious Arthritis". The row says where it was found.
    expect(find('infectious arthritis').rows).toEqual([{ kind: 'note', slug: 'septic-arthritis', chapter: 130, part: 5, also: null, inChapter: true }]);
    expect(find('septic arth').rows).toEqual([{ kind: 'note', slug: 'septic-arthritis', chapter: 130, part: 5, also: null, inChapter: false }]);
    // Every word typed must be found in ONE name: a title word and an alias word together find nothing.
    expect(labels('kidney aki')).toEqual([]);
    expect(labels('zzz')).toEqual([]);
  });

  it('a common word: sections first, then rows by part, the part with the most first, best first inside it', () => {
    const f = find('infection');
    expect(f.kind).toBe('words');
    expect(f.parts).toEqual([]);
    expect(f.sections).toHaveLength(11);
    expect(f.sections.slice(0, 2)).toEqual([{ part: 5, number: 2 }, { part: 5, number: 3 }]);
    const parts = f.rows.map((r) => r.part).filter((p, i, all) => p !== all[i - 1]);
    expect(parts).toEqual([5, 2, 4]);
    const five = f.rows.filter((r) => r.part === 5);
    expect(five.length).toBeGreaterThan(50);
    // Inside part 5: names that begin with "infection" first, then the rest, each run in chapter order.
    const begins = (r: FoundRow) => (r.kind === 'chapter' ? foldForFind(contents.chapters[r.chapter - 1]!.title).startsWith('infection') : false);
    const firstRest = five.findIndex((r) => !begins(r));
    expect(firstRest).toBeGreaterThan(0);
    expect(five.slice(firstRest).some(begins)).toBe(false);
    for (const run of [five.slice(0, firstRest), five.slice(firstRest)]) expect(run.map((r) => r.chapter)).toEqual([...run.map((r) => r.chapter)].sort((a, b) => a - b));
    expect(five.map(label)).toEqual(expect.arrayContaining(['c-difficile-infection', 'staphylococcal-infections', 'streptococcal-infections']));
    // A chapter with a note is listed as the note, never twice.
    expect(five.map(label)).not.toContain('ch134');
    expect(five.map(label)).not.toContain('community-acquired-pneumonia');
  });

  it('a part is found by its name, ahead of everything else', () => {
    const f = find('infectious diseases');
    expect(f.parts).toEqual([5]);
    expect(find('kidney urinary').parts).toEqual([9]);
  });

  it('"fungal": the section, and the chapter whose own name matches', () => {
    const f = find('fungal');
    expect(f.sections).toEqual([{ part: 5, number: 16 }]);
    expect(f.rows).toEqual([{ kind: 'chapter', chapter: 211, part: 5 }]);
  });

  it('inside a part, only that part answers', () => {
    expect(find('infection', 4)).toMatchObject({ parts: [], sections: [] });
    expect(new Set(find('infection', 4).rows.map((r) => r.part))).toEqual(new Set([4]));
    expect(find('infectious diseases', 5).parts).toEqual([]);
    expect(labels('310', 5)).toEqual([]);
    expect(labels('13', 5)).toEqual(['septic-arthritis', 'ch131', 'ch132', 'ch133', 'c-difficile-infection', 'ch135', 'ch136', 'ch137', 'ch138', 'ch139']);
    expect(labels('p 2300', 5)).toEqual([]);
    expect(find('part 5', 5).parts).toEqual([5]);
    expect(find('part 5', 4).parts).toEqual([]);
  });

  it('is fast enough to run on every keystroke', () => {
    const t = performance.now();
    for (let i = 0; i < 200; i++) findInLibrary(contents, ['infection', 'a', 'acute k', '13', 'p 2300'][i % 5]!);
    expect(performance.now() - t).toBeLessThan(1000);
  });
});

describe('where the match shows in a name', () => {
  const shown = (text: string, q: string) => findMarks(text, q).map(([a, b]) => text.slice(a, b));
  it('marks the start of each word that was typed, on the words as printed', () => {
    expect(shown('Clinical Syndromes: Community-Acquired Infections', 'infection')).toEqual(['Infection']);
    expect(shown('Alzheimer’s Disease', 'alzheimers')).toEqual(['Alzheimer’s']);
    expect(shown('Guillain-Barré Syndrome and Other Immune-Mediated Neuropathies', 'barre guil')).toEqual(['Guil', 'Barré']);
    expect(shown('C. difficile infection', 'c diff')).toEqual(['C', 'diff']);
    expect(shown('Infections', 'inf infection')).toEqual(['Infection']);
  });
  it('marks nothing for a number, a page, a part or a name that does not match', () => {
    expect(findMarks('Acute Kidney Injury', '310')).toEqual([]);
    expect(findMarks('Part 5', 'part 5')).toEqual([]);
    expect(findMarks('Acute Kidney Injury', 'acute liver')).toEqual([]);
  });
});

describe('the nearest note for a chapter with none', () => {
  const chapters = [1, 2, 3, 4, 5, 6, 7, 8].map((number) => ({ number, part: number <= 4 ? 1 : number <= 6 ? 2 : 3 }));
  it('the nearest chapter with a note in the same part; the one before wins a tie; else the nearest in the book', () => {
    const near = nearestChapters(chapters, new Set([1, 3, 8]));
    expect(near.has(1)).toBe(false);
    expect(near.get(2)).toBe(1);
    expect(near.get(4)).toBe(3);
    // Part 2 (chapters 5 and 6) has no note: the nearest in the book. 5 is 2 from chapter 3 and 3 from chapter 8.
    expect(near.get(5)).toBe(3);
    expect(near.get(6)).toBe(8);
    expect(near.get(7)).toBe(8);
  });
  it('null when the book has no note', () => {
    expect([...nearestChapters(chapters, new Set()).values()].every((v) => v === null)).toBe(true);
  });
  it('on the real book: chapter 211 is sent to the nearest note in Infectious Diseases', () => {
    expect(contents.chapters[210]!.nearest).toBe('streptococcal-infections');
    expect(contents.chapters[309]!.nearest).toBeNull();
    expect(contents.chapters[310]!.nearest).toBe('acute-kidney-injury');
  });
});

describe('the part route reads its number from the path', () => {
  it('"5" is 5, and 0 is the chapters with no part', () => {
    expect(LibraryPartParams.parse({ subject: 'own', number: '5' })).toEqual({ subject: 'own', number: 5 });
    expect(LibraryPartParams.parse({ subject: 'medicine', number: '0' }).number).toBe(0);
    expect(LibraryPartParams.safeParse({ subject: 'own', number: 'five' }).success).toBe(false);
    expect(LibraryPartParams.safeParse({ subject: 'own', number: '1.5' }).success).toBe(false);
  });
});
