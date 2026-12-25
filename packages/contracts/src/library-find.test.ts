import { describe, expect, it } from 'vitest';
import { contents21e as contents, contentsOf, file21e, NOTES } from './fixtures/library-21e';
import { LibraryContents } from './library-book';
import { findInLibrary, findMarks, LibraryFound, nearestChapters, nearestNotes, type FoundRow } from './library-find';
import { foldForFind } from './library-fold';

const find = (q: string, part?: number) => LibraryFound.parse(findInLibrary(contents, q, part === undefined ? {} : { part }));
const label = (r: FoundRow) => (r.kind === 'note' ? r.slug : `ch${r.chapter}`);
const labels = (q: string, part?: number) => find(q, part).rows.map(label);

describe('Find in the Library, on Harrison’s 21e as printed', () => {
  it('the fixture is the whole book', () => {
    expect(contents.chapters).toHaveLength(492);
    expect(contents.parts).toHaveLength(20);
    expect(contents.chapters[491]!.pages!.to).toBeNull();
    expect(file21e.counts.chapters).toBe(492);
  });

  it('nothing typed, or one letter, finds nothing', () => {
    for (const q of ['', '  ', 'a', '’', '1234567']) expect(find(q)).toEqual({ kind: 'empty', page: null, parts: [], sections: [], rows: [] });
  });

  it('a chapter number gives that chapter, then the chapters whose number starts with it', () => {
    expect(labels('310')).toEqual(['acute-kidney-injury']);
    for (const q of ['ch310', 'ch 310', 'Ch. 310', 'chapter 310']) expect(find(q)).toEqual(find('310'));
    expect(find('310').kind).toBe('number');
    expect(labels('13')).toEqual(['ch13', 'septic-arthritis', 'ch131', 'ch132', 'ch133', 'c-difficile-infection', 'ch135', 'ch136', 'ch137', 'acute-meningitis', 'ch139']);
    expect(labels('013')).toEqual(labels('13'));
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
    // Harrison's has chapters one page long (43, 101, 173…): each holds its own page and no other.
    const one = contents.chapters[42]!;
    expect(one.pages!.to).toBe(one.pages!.from);
    expect(labels(`p ${one.pages!.from}`)).toEqual(['ch43']);
    expect(labels(`p ${one.pages!.from + 1}`)).toEqual(['ch44']);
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
    // Chapters with no note are in book order: “Non-Hodgkin’s Lymphoma” (108), then “Hodgkin’s Lymphoma” (109).
    expect(labels('hodgkin')).toEqual(['ch108', 'ch109']);
    expect(labels('alzheimer´s')).toEqual(['ch431']);
    expect(labels('guillain−barre')).toEqual(['ch447']);
    expect(find('３１０')).toEqual(find('310'));
    expect(labels('hodgkins')).toEqual(['ch108', 'ch109']);
  });

  it('a note is found by its title, by an alias, or through its printed chapter name', () => {
    expect(find('c difficile').rows).toEqual([{ kind: 'note', slug: 'c-difficile-infection', chapter: 134, part: 5, also: null, inChapter: false }]);
    expect(find('AKI').rows).toEqual([{ kind: 'note', slug: 'acute-kidney-injury', chapter: 310, part: 9, also: 'AKI', inChapter: false }]);
    // A note found by an alias is ahead of a chapter with no note (chapter 313's printed name holds "renal failure").
    expect(find('renal fail').rows).toEqual([
      { kind: 'note', slug: 'acute-kidney-injury', chapter: 310, part: 9, also: 'Acute renal failure', inChapter: false },
      { kind: 'chapter', chapter: 313, part: 9 },
    ]);
    // "mening": the note "Acute meningitis" first, then the chapters with no note, in book order.
    expect(labels('mening').slice(0, 3)).toEqual(['acute-meningitis', 'ch139', 'ch155']);
    expect(labels('meningoc')).toEqual(['ch155']);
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
    // Inside part 5, as the "infection" board: the notes found by their own titles first, in chapter order; then the
    // chapters with no note, found through their printed names, in book order.
    expect(five.slice(0, 3).map(label)).toEqual(['c-difficile-infection', 'staphylococcal-infections', 'streptococcal-infections']);
    const rest = five.slice(3);
    expect(rest.every((r) => r.kind === 'chapter')).toBe(true);
    expect(rest.map((r) => r.chapter)).toEqual([...rest.map((r) => r.chapter)].sort((x, y) => x - y));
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
    expect(labels('13', 5)).toEqual(['septic-arthritis', 'ch131', 'ch132', 'ch133', 'c-difficile-infection', 'ch135', 'ch136', 'ch137', 'acute-meningitis', 'ch139']);
    // Bare digits past the last chapter are a page inside a part too.
    expect(find('1040', 5)).toMatchObject({ kind: 'page', page: 1040 });
    expect(labels('1040', 5)).toEqual(['septic-arthritis']);
    // A part the book does not have, or part 0 in a book that has parts, answers nothing.
    expect(find('infection', 99).rows).toEqual([]);
    expect(find('infection', 0)).toMatchObject({ parts: [], sections: [], rows: [] });
    expect(labels('p 2300', 5)).toEqual([]);
    expect(find('part 5', 5).parts).toEqual([5]);
    expect(find('part 5', 4).parts).toEqual([]);
  });

  it('a book with no parts (never imported): every chapter is in part 0, and Find still answers', () => {
    const flat = contentsOf(NOTES, file21e, (raw) => {
      raw.parts = [];
      for (const c of raw.chapters) Object.assign(c, { part: 0, section: null });
    });
    const f = findInLibrary(flat, 'infection');
    expect(f.parts).toEqual([]);
    expect(f.sections).toEqual([]);
    expect(new Set(f.rows.map((r) => r.part))).toEqual(new Set([0]));
    expect(f.rows.slice(0, 3).map(label)).toEqual(['c-difficile-infection', 'staphylococcal-infections', 'streptococcal-infections']);
    expect(findInLibrary(flat, 'part 5')).toMatchObject({ kind: 'part', parts: [] });
    expect(findInLibrary(flat, '310', { part: 0 }).rows.map(label)).toEqual(['acute-kidney-injury']);
  });

  it('a book with no notes: every chapter answers as itself, and none has a nearest note', () => {
    const bare = contentsOf([]);
    expect(findInLibrary(bare, '310').rows).toEqual([{ kind: 'chapter', chapter: 310, part: 9 }]);
    expect(findInLibrary(bare, 'aki').rows).toEqual([]);
    expect(bare.chapters.every((c) => c.nearest === null)).toBe(true);
  });

  // About 0.2 s on a laptop (1 ms a find). The bound is loose on purpose: a shared CI runner is ten times slower
  // under load, and what this guards is a rule that grows with the square of the book, which would take minutes.
  it('at 500 notes with 12 other names each: the index and 200 finds stay far from a rule that grows with the square of the book', { timeout: 30_000 }, () => {
    const many = contentsOf(
      file21e.parts.flatMap((p) => (p.sections ?? [{ chapters: p.chapters ?? [] }]).flatMap((s) => s.chapters)).flatMap((c) =>
        [0, 1].slice(0, c.number <= 8 ? 2 : 1).map((k) => ({ slug: `n-${c.number}-${k}`, title: `${c.title} ${k ? 'in practice' : ''}`.trim(), chapter: c.number, aliases: Array.from({ length: 12 }, (_, i) => `other name ${c.number} ${k} ${i}`) })),
      ),
    );
    expect(many.notes).toHaveLength(500);
    const t = performance.now();
    findInLibrary(many, '');
    for (let i = 0; i < 200; i++) findInLibrary(many, ['infection', 'an', 'acute k', '13', 'p 2300', 'other name 31'][i % 6]!);
    expect(performance.now() - t).toBeLessThan(10_000);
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
    expect(shown('Weiße Straße', 'strass')).toEqual(['Straß']);
  });
  it('whatever is typed, the marks are ranges of the original, in order, apart, and never inside a character', () => {
    // A fixed pseudo-random walk over letters that fold oddly (two letters from one, marks, pairs, apostrophes).
    let seed = 7;
    const next = (n: number) => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) % n;
    const bits = ['a', 'b', 'Inf', 'ß', 'İ', 'é', 'e\u0301', 'ö', '’', "'", '-', '–', ' ', '  ', '.', 'ﬁ', '😀', '𝒜', 'β', '３', 'Æ', 'x'];
    for (let round = 0; round < 3000; round++) {
      const text = Array.from({ length: 1 + next(14) }, () => bits[next(bits.length)]!).join('');
      const words = foldForFind(text).split(' ').filter(Boolean);
      if (!words.length) continue;
      const typed = Array.from({ length: 1 + next(2) }, () => words[next(words.length)]!).map((w) => w.slice(0, 1 + next(w.length))).join(' ');
      let end = 0;
      for (const [a, b] of findMarks(text, typed)) {
        expect(a).toBeGreaterThanOrEqual(end);
        expect(b).toBeGreaterThan(a);
        expect(b).toBeLessThanOrEqual(text.length);
        // Never between the two halves of a pair.
        for (const at of [a, b]) expect(at === text.length || !(text.charCodeAt(at) >= 0xdc00 && text.charCodeAt(at) <= 0xdfff)).toBe(true);
        end = b;
      }
    }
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
  it('of that chapter’s notes, the closest in reading order: its last when it comes before, its first when after', () => {
    const notes = [{ slug: 'a1', chapter: 3 }, { slug: 'a2', chapter: 3 }, { slug: 'b1', chapter: 8 }, { slug: 'b2', chapter: 8 }];
    const near = nearestNotes(chapters, notes);
    expect(near.get(4)).toBe('a2');
    expect(near.get(2)).toBe('a1');
    expect(near.get(7)).toBe('b1');
    expect(near.has(3)).toBe(false);
    expect([...nearestNotes(chapters, []).values()].every((v) => v === null)).toBe(true);
  });
  it('on the real book: chapter 211 is sent to the nearest note in Infectious Diseases', () => {
    expect(contents.chapters[210]!.nearest).toBe('streptococcal-infections');
    expect(contents.chapters[309]!.nearest).toBeNull();
    expect(contents.chapters[310]!.nearest).toBe('acute-kidney-injury');
    // Chapter 127 follows chapter 126, which has two notes: the second is the one just before it.
    expect(contents.chapters[126]!.nearest).toBe('hospital-acquired-pneumonia');
    expect(contents.chapters[124]!.nearest).toBe('community-acquired-pneumonia');
  });
});

describe('a book whose pages are not checked against the print', () => {
  const bare = LibraryContents.parse({ ...contents, chapters: contents.chapters.map((c) => ({ ...c, pages: null })) });
  it('no page finds a chapter, asked as "p 1" or as a bare number past the last chapter; names and numbers still do', () => {
    expect(findInLibrary(bare, 'p 1')).toMatchObject({ kind: 'page', rows: [] });
    expect(findInLibrary(bare, '2300')).toMatchObject({ kind: 'page', rows: [] });
    expect(findInLibrary(bare, 'ch 310').rows).toEqual(findInLibrary(contents, 'ch 310').rows);
    expect(findInLibrary(bare, 'kidney').rows).toEqual(findInLibrary(contents, 'kidney').rows);
  });
});
