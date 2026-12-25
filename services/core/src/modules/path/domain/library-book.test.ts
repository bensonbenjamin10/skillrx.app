import { type BookMap, findInLibrary, LibraryContents, LibraryHome, LibraryPart, LibraryStates, tocOfBook } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { topicsOf } from '../service/plan-sources.service';
import type { ShelfEntry } from './library';
import { type BookInput, contentsFrom, emptyHome, homeFrom, partFrom, statesFrom } from './library-book';
import { plan } from './planner';

const topic = (slug: string, title: string, o: { highYield?: boolean; order?: number; aliases?: string[]; alsoCovers?: number[] } = {}) => ({
  slug, title, order: o.order ?? 1, highYield: o.highYield ?? true, segments: [{ segment: 'resident' as const, minutes: 12 }], version: 1,
  sections: ['One', 'Two'], checks: 6, reviewedBy: 'Dr Rao, MD', reviewedAt: '2026-12-12T08:00:00.000Z', liveSince: '2026-11-20T08:00:00.000Z', aliases: o.aliases ?? [], alsoCovers: o.alsoCovers ?? [],
});
type Topic = ReturnType<typeof topic>;
const chapter = (number: number, title: string, partNumber: number | null, sectionNumber: number | null, ...topics: Topic[]): BookMap['chapters'][number] => ({
  number, title, part: partNumber === null ? null : `Part ${partNumber}`, partNumber, sectionNumber, pages: { from: number * 10, to: number * 10 + 8 }, topics,
});
/**
 * A small book in the shape of the real one: part 1 has sections, part 2 has none, part 3 has no note at all, and
 * its last chapter is open-ended. Seven chapters, five notes in four of them.
 */
const book = (edit: (b: BookMap) => void = () => undefined): BookMap => {
  const b: BookMap = {
    book: { slug: 'harrisons-21e', title: "Harrison's Principles of Internal Medicine", edition: '21e', shortLabel: 'H21', specialtyId: 'general-medicine' },
    parts: [
      { number: 1, title: 'Infectious Diseases', sections: [{ number: 1, title: 'Basic Considerations' }, { number: 2, title: 'Clinical Syndromes' }, { number: 3, title: 'A section the book names and no chapter sits in' }] },
      { number: 2, title: 'Disorders of the Kidney', sections: [] },
      { number: 3, title: 'Neurologic Disorders', sections: [] },
    ],
    chapters: [
      chapter(1, 'Approach to the Patient with an Infectious Disease', 1, 1, topic('approach', 'Approach to infection', { highYield: false })),
      chapter(2, 'Pneumonia', 1, 2, topic('cap', 'Community-acquired pneumonia', { aliases: ['CAP'] }), topic('hap', 'Hospital-acquired pneumonia', { order: 2 })),
      chapter(3, 'Infective Endocarditis', 1, 2),
      chapter(4, 'Acute Kidney Injury', 2, null, topic('aki', 'Acute kidney injury', { aliases: ['AKI', 'acute renal failure'] })),
      chapter(5, 'Chronic Kidney Disease', 2, null),
      chapter(6, 'Seizures and Epilepsy', 3, null),
      { ...chapter(7, 'Alzheimer’s Disease', 3, null), pages: { from: 70, to: null } },
    ],
  };
  edit(b);
  return b;
};
const subject = { id: 'general-medicine', name: 'General Medicine', textbook: "Harrison's 21e" };
const entry = (slug: string, e: Partial<ShelfEntry>): ShelfEntry => ({ slug, finishedAt: null, readFraction: null, place: null, placedAt: null, checksAnswered: 0, checksRight: 0, ...e });
type Finish = { slug: string; date: string; readingSeconds: number | null };
const input = (o: { shelf?: ShelfEntry[]; finished?: Finish[]; own?: boolean; book?: BookMap; today?: string; first?: string[]; off?: string[]; metered?: (slug: string) => boolean } = {}): BookInput => {
  const b = o.book ?? book();
  return {
    subject,
    own: o.own ?? true,
    book: b,
    books: [b],
    // The plan is laid over the same book, as the service lays it: 12-minute notes on a 30-minute day, two a day; the
    // taster (cap) first, then the high-yield notes in book order (hap, aki), then the rest (approach).
    plan: plan({
      topics: topicsOf(tocOfBook(b)), tasterSlug: 'cap', segment: 'resident', dailyMinutes: 30, start: '2026-12-10', today: o.today ?? '2026-12-10', finished: o.finished ?? [],
      ...(o.first ? { firsts: [{ from: '2026-12-10', slugs: new Set(o.first) }] } : {}),
      ...(o.off ? { set: new Map(o.off.map((date) => [date, 0] as const)) } : {}),
    }),
    shelf: o.shelf ?? [],
    metered: o.metered ?? (() => true),
  };
};
const HASH = 'a'.repeat(64);
const at = new Date('2026-12-11T10:00:00Z');

describe('time and place on the rows (ADR-0035)', () => {
  const place = { ahead: 0.5, blocks: 10, stoppedAt: 'Causes', sections: [{ title: 'Definition', minutes: 1, start: 0, read: 1 }, { title: 'Causes', minutes: 2, start: 3, read: 0.5 }] };
  const part = entry('aki', { readFraction: 0.5, place, placedAt: at });
  it('Continue carries its sections in whole minutes that add up to the note, and where the doctor stopped', () => {
    const h = homeFrom(input({ shelf: [part] }), HASH);
    expect(h.continue).toMatchObject({ slug: 'aki', minutes: 12, minutesLeft: 6, stoppedAt: 'Causes', progress: [{ title: 'Definition', minutes: 4, read: 1 }, { title: 'Causes', minutes: 8, read: 0.5 }] });
    expect(LibraryHome.parse(h)).toEqual(h);
  });
  it('a finished note has no place, however far the shelf puts it', () => {
    const row = partFrom(input({ shelf: [{ ...part, finishedAt: at }] }), 2)!.chapters[0]!.notes[0]!;
    expect(row).toMatchObject({ state: 'read', minutesLeft: null, stoppedAt: null });
  });
  it('"Up to 15 min" counts by the time left: a long note joins once little of it is left', () => {
    const long = book((b) => (b.chapters[3]!.topics[0]!.segments = [{ segment: 'resident', minutes: 28 }]));
    expect(homeFrom(input({ book: long }), HASH).counts).toMatchObject({ short: 3, shortRead: 0, shortHighYield: 2 });
    expect(homeFrom(input({ book: long, shelf: [part] }), HASH).counts).toMatchObject({ short: 4, shortHighYield: 3 });
  });
});

describe('the books of a subject (ADR-0040)', () => {
  it('each says what is left of the note last left open in it, whichever book is on the page', () => {
    const gyn = book((b) => {
      b.book = { ...b.book, slug: 'second', title: 'Second' };
      b.chapters = [chapter(1, 'One', 1, 1, topic('g1', 'G1'), topic('g2', 'G2', { order: 2 }))];
    });
    const place = { ahead: 0.5, blocks: 10, stoppedAt: null, sections: [] };
    const shelf = [entry('g1', { readFraction: 0.75, place: { ...place, ahead: 0.25 }, placedAt: new Date('2026-12-10T10:00:00Z') }), entry('g2', { readFraction: 0.5, place, placedAt: at })];
    const both = book((b) => (b.chapters = [...b.chapters, ...gyn.chapters]));
    const one = { ...input({ shelf }), plan: input({ book: both }).plan };
    const h = homeFrom({ ...one, books: [one.book, gyn] }, HASH);
    expect(h.books.map((b) => [b.slug, b.notes, b.today, b.left])).toEqual([['harrisons-21e', 4, true, null], ['second', 2, false, 6]]);
    expect(homeFrom({ ...one, book: gyn, books: [one.book, gyn] }, HASH).books).toEqual(h.books);
  });
});

describe('the Library at full-book scale: Home', () => {
  it('lists every part in book order with its counts, a part with no notes included, and the whole book’s counts', () => {
    const h = homeFrom(input(), HASH);
    expect(LibraryHome.parse(h)).toEqual(h);
    expect(h).toMatchObject({ subject, own: true, book: { slug: 'harrisons-21e', shortLabel: 'H21' }, elsewhere: null, contentsHash: HASH, continue: null });
    expect(h.counts).toEqual({ notes: 4, read: 0, highYield: 3, highYieldRead: 0, short: 4, shortRead: 0, shortHighYield: 3, shortHighYieldRead: 0, chapters: 7, chaptersWithNotes: 3 });
    expect(h.parts).toEqual([
      { number: 1, title: 'Infectious Diseases', counts: { notes: 3, read: 0, highYield: 2, highYieldRead: 0, short: 3, shortRead: 0, shortHighYield: 2, shortHighYieldRead: 0, chapters: 3, chaptersWithNotes: 2 }, today: true },
      { number: 2, title: 'Disorders of the Kidney', counts: { notes: 1, read: 0, highYield: 1, highYieldRead: 0, short: 1, shortRead: 0, shortHighYield: 1, shortHighYieldRead: 0, chapters: 2, chaptersWithNotes: 1 }, today: false },
      { number: 3, title: 'Neurologic Disorders', counts: { notes: 0, read: 0, highYield: 0, highYieldRead: 0, short: 0, shortRead: 0, shortHighYield: 0, shortHighYieldRead: 0, chapters: 2, chaptersWithNotes: 0 }, today: false },
    ]);
  });

  it('today is the topic the plan offers, with the part that holds it; none in another subject’s book', () => {
    // The taster is first on the path, so it is today's on the first day.
    expect(homeFrom(input(), HASH).today).toEqual({ slug: 'cap', title: 'Community-acquired pneumonia', part: 1 });
    const browsing = homeFrom(input({ own: false }), HASH);
    expect(browsing.today).toBeNull();
    expect(browsing.parts.map((p) => p.today)).toEqual([false, false, false]);
    // With every note of part 1 read, today's note is in part 2, and the counts say what is read.
    const read: Finish[] = ['cap', 'hap', 'approach'].map((slug) => ({ slug, date: '2026-12-10', readingSeconds: 720 }));
    const later = homeFrom(input({ finished: read, today: '2026-12-11', shelf: read.map((f) => entry(f.slug, { finishedAt: at })) }), HASH);
    expect(later.today).toMatchObject({ slug: 'aki', part: 2 });
    expect(later.parts.map((p) => [p.today, p.counts.read, p.counts.highYieldRead])).toEqual([[false, 3, 2], [true, 0, 0], [false, 0, 0]]);
    expect(later.counts).toMatchObject({ notes: 4, read: 3, highYield: 3, highYieldRead: 2 });
  });

  it('on a day she set off nothing is today’s: no strip on Home, no part marked, no note in state today', () => {
    const i = input({ off: ['2026-12-10'] });
    expect(i.plan.status).toBe('dayOff');
    const h = homeFrom(i, HASH);
    expect(h.today).toBeNull();
    expect(h.parts.map((p) => p.today)).toEqual([false, false, false]);
    expect(partFrom(i, 1)!.today).toBeNull();
    expect(statesFrom(i).notes.map((n) => n.state)).toEqual(['new', 'new', 'new', 'new']);
    // What the day off pushed back is still on her plan, and "Where you stand" lists it from the first note on.
    expect(h.stand.slugs).toEqual(['cap', 'hap', 'aki']);
    expect(partFrom(i, 1)!.chapters[1]!.notes[0]).toMatchObject({ slug: 'cap', state: 'new', planWeek: 1 });
  });

  it('Continue reading is the part-read note whose place was saved last; a finished one never is', () => {
    const earlier = new Date('2026-12-11T08:00:00Z');
    const h = homeFrom(input({ shelf: [entry('aki', { readFraction: 0.5, placedAt: earlier }), entry('hap', { readFraction: 0.25, placedAt: at }), entry('cap', { finishedAt: at, readFraction: 0.9, placedAt: new Date('2026-12-12T08:00:00Z') })] }), HASH);
    expect(h.continue).toMatchObject({ slug: 'hap', state: 'continue', minutes: 12, minutesLeft: 9, part: 1, section: 2, chapter: { number: 2, title: 'Pneumonia', pages: { from: 20, to: 28 } } });
  });

  it('Where you stand: the high-yield notes not started, in the order the plan reaches them; the first three as rows', () => {
    const h = homeFrom(input(), HASH);
    // Not `approach` (not high yield), and not `cap`: today's note has its own strip and is `today`, not `new`.
    expect(h.stand.slugs).toEqual(['hap', 'aki']);
    expect(h.stand.first.map((n) => [n.slug, n.state, n.part])).toEqual([['hap', 'new', 1], ['aki', 'new', 2]]);
    // The doctor asked to read the kidney first: the plan reaches it before the rest, and so does this list.
    expect(homeFrom(input({ first: ['aki'] }), HASH).stand.slugs).toEqual(['aki', 'hap']);
    // A note read, or one the doctor is part-way through, is no longer "not started".
    const moved = homeFrom(input({ shelf: [entry('cap', { finishedAt: at }), entry('aki', { readFraction: 0.5, placedAt: at })], finished: [{ slug: 'cap', date: '2026-12-09', readingSeconds: 720 }], own: false }), HASH);
    expect(moved.stand.slugs).toEqual(['hap']);
    // Another subject's book has no plan order and no today: book order.
    expect(homeFrom(input({ own: false }), HASH).stand.slugs).toEqual(['cap', 'hap', 'aki']);
    expect(homeFrom(input({ own: false, first: ['aki'] }), HASH).stand.slugs).toEqual(['cap', 'hap', 'aki']);
    // Never more than three rows, however many the list holds.
    const many = book((b) => b.chapters[4]!.topics.push(topic('ckd', 'Chronic kidney disease'), topic('ckd-mbd', 'Mineral and bone disorder', { order: 2 })));
    const big = homeFrom(input({ book: many }), HASH);
    expect(big.stand.slugs).toEqual(['hap', 'aki', 'ckd', 'ckd-mbd']);
    expect(big.stand.first.map((n) => n.slug)).toEqual(['hap', 'aki', 'ckd']);
  });

  it('a book whose contents were never imported has one part, 0, with no title, and every chapter in it', () => {
    const loose = book((b) => {
      b.parts = [];
      for (const c of b.chapters) Object.assign(c, { partNumber: null, sectionNumber: null, part: null });
    });
    const h = homeFrom(input({ book: loose }), HASH);
    expect(h.parts).toEqual([{ number: 0, title: null, counts: { notes: 4, read: 0, highYield: 3, highYieldRead: 0, short: 4, shortRead: 0, shortHighYield: 3, shortHighYieldRead: 0, chapters: 7, chaptersWithNotes: 3 }, today: true }]);
    expect(h.today).toMatchObject({ slug: 'cap', part: 0 });
    const p = partFrom(input({ book: loose }), 0)!;
    expect(LibraryPart.parse(p)).toEqual(p);
    expect(p).toMatchObject({ number: 0, title: null, sections: [], parts: [{ number: 0, title: null, notes: 4, read: 0 }] });
    expect(p.chapters.map((c) => c.number)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(partFrom(input({ book: loose }), 1)).toBeNull();
  });

  it('a chapter saved by hand that the contents file does not hold sits in part 0, listed last, and Find still has its contents', () => {
    // As content answers such a book: the file's open-ended last chapter is no longer the last, so it ends where the stray one begins.
    const mixed = book((b) => {
      b.chapters[6]!.pages!.to = 79;
      b.chapters.push({ ...chapter(8, 'An appendix of ours', null, null, topic('appendix', 'Our appendix')), part: null, pages: { from: 80, to: null } });
    });
    const c = LibraryContents.parse({ hash: HASH, ...contentsFrom(mixed) });
    expect(c.chapters.slice(-2).map((x) => [x.number, x.part, x.pages])).toEqual([[7, 3, { from: 70, to: 79 }], [8, 0, { from: 80, to: null }]]);
    expect(findInLibrary(c, 'appendix').rows).toEqual([{ kind: 'note', slug: 'appendix', chapter: 8, part: 0, also: null, inChapter: false }]);
    expect(homeFrom(input({ book: mixed }), HASH).parts.map((p) => [p.number, p.title, p.counts.notes])).toEqual([[1, 'Infectious Diseases', 3], [2, 'Disorders of the Kidney', 1], [3, 'Neurologic Disorders', 0], [0, null, 1]]);
    expect(partFrom(input({ book: mixed }), 0)!.chapters.map((c) => c.number)).toEqual([8]);
  });

  it('a subject with nothing published: no book, zero counts, and the subject to read meanwhile', () => {
    const h = emptyHome(subject, true, { id: 'obgyn', name: 'Obstetrics', notes: 3 });
    expect(LibraryHome.parse(h)).toEqual(h);
    expect(h).toMatchObject({ book: null, contentsHash: null, parts: [], continue: null, today: null, stand: { slugs: [], first: [] }, elsewhere: { id: 'obgyn', notes: 3 } });
  });
});

describe('the Library at full-book scale: one part', () => {
  it('lists its sections with their counts and chapter span, then EVERY chapter in book order with its notes', () => {
    const p = partFrom(input(), 1)!;
    expect(LibraryPart.parse(p)).toEqual(p);
    expect(p).toMatchObject({ subject, own: true, number: 1, title: 'Infectious Diseases', counts: { notes: 3, chapters: 3, chaptersWithNotes: 2 } });
    // The section no chapter sits in is not listed.
    expect(p.sections).toEqual([
      { number: 1, title: 'Basic Considerations', counts: { notes: 1, read: 0, highYield: 0, highYieldRead: 0, short: 1, shortRead: 0, shortHighYield: 0, shortHighYieldRead: 0, chapters: 1, chaptersWithNotes: 1 }, from: 1, to: 1 },
      { number: 2, title: 'Clinical Syndromes', counts: { notes: 2, read: 0, highYield: 2, highYieldRead: 0, short: 2, shortRead: 0, shortHighYield: 2, shortHighYieldRead: 0, chapters: 2, chaptersWithNotes: 1 }, from: 2, to: 3 },
    ]);
    expect(p.chapters.map((c) => [c.number, c.title, c.section, c.pages, c.notes.map((n) => n.slug)])).toEqual([
      [1, 'Approach to the Patient with an Infectious Disease', 1, { from: 10, to: 18 }, ['approach']],
      [2, 'Pneumonia', 2, { from: 20, to: 28 }, ['cap', 'hap']],
      [3, 'Infective Endocarditis', 2, { from: 30, to: 38 }, []],
    ]);
    expect(p.chapters[1]!.notes[0]).toMatchObject({ slug: 'cap', state: 'today', minutes: 12, minutesLeft: null, planWeek: 1, checks: 6, highYield: true, aliases: ['CAP'], part: 1, section: 2, sections: ['One', 'Two'], reviewedBy: 'Dr Rao, MD' });
    expect(p.today).toEqual({ slug: 'cap', title: 'Community-acquired pneumonia', section: 2 });
  });

  it('a chapter with no note names the nearest note: of the nearest chapter that has one, in its own part first', () => {
    const one = partFrom(input(), 1)!;
    // Ch 3 follows ch 2, whose LAST note is the closest in reading order. A chapter with notes names none.
    expect(one.chapters.map((c) => c.nearest?.slug ?? null)).toEqual([null, null, 'hap']);
    expect(one.chapters[2]!.nearest).toEqual({ slug: 'hap', title: 'Hospital-acquired pneumonia', chapter: 2, part: 1, minutes: 12 });
    // Ch 5 (part 2) is nearest ch 4's note; chs 6 and 7 (part 3, no note in the part) reach back to it across parts.
    expect(partFrom(input(), 2)!.chapters.map((c) => c.nearest?.slug ?? null)).toEqual([null, 'aki']);
    expect(partFrom(input(), 3)!.chapters.map((c) => [c.number, c.nearest?.slug, c.nearest?.part])).toEqual([[6, 'aki', 2], [7, 'aki', 2]]);
    // When the nearest chapter comes after, its FIRST note.
    const late = book((b) => (b.chapters[0]!.topics = []));
    expect(partFrom(input({ book: late }), 1)!.chapters[0]!.nearest).toMatchObject({ slug: 'cap', chapter: 2 });
  });

  it('a part with no sections has none; the last chapter of the book is open-ended; today is null outside its part', () => {
    const p = partFrom(input(), 3)!;
    expect(p).toMatchObject({ number: 3, sections: [], today: null, counts: { notes: 0, chapters: 2, chaptersWithNotes: 0 } });
    expect(p.chapters.map((c) => [c.section, c.pages])).toEqual([[null, { from: 60, to: 68 }], [null, { from: 70, to: null }]]);
  });

  it('carries every part’s notes and notes read, for the part switcher', () => {
    const p = partFrom(input({ shelf: [entry('aki', { finishedAt: at })], finished: [{ slug: 'aki', date: '2026-12-10', readingSeconds: 700 }] }), 1)!;
    expect(p.parts).toEqual([
      { number: 1, title: 'Infectious Diseases', notes: 3, read: 0 },
      { number: 2, title: 'Disorders of the Kidney', notes: 1, read: 1 },
      { number: 3, title: 'Neurologic Disorders', notes: 0, read: 0 },
    ]);
  });

  it('has no part the book does not: 0 when every chapter sits in a part, and a number past the last', () => {
    expect(partFrom(input(), 0)).toBeNull();
    expect(partFrom(input(), 4)).toBeNull();
  });

  it('a doctor of another subject sees the same part with nothing of a plan: no today, no plan week', () => {
    const p = partFrom(input({ own: false }), 1)!;
    expect(p).toMatchObject({ own: false, today: null });
    expect(p.chapters.flatMap((c) => c.notes).map((n) => [n.state, n.planWeek])).toEqual([['new', null], ['new', null], ['new', null]]);
  });
});

describe('the Library at full-book scale: the contents Find reads, and the doctor’s states', () => {
  it('holds the parts, every chapter and every live note with its other names, and nothing of a doctor', () => {
    const c = { hash: HASH, ...contentsFrom(book()) };
    expect(LibraryContents.parse(c)).toEqual(c);
    expect(c.parts).toEqual([
      { number: 1, title: 'Infectious Diseases', sections: [{ number: 1, title: 'Basic Considerations', from: 1, to: 1 }, { number: 2, title: 'Clinical Syndromes', from: 2, to: 3 }] },
      { number: 2, title: 'Disorders of the Kidney', sections: [] },
      { number: 3, title: 'Neurologic Disorders', sections: [] },
    ]);
    expect(c.chapters.map((x) => [x.number, x.part, x.section, x.nearest])).toEqual([[1, 1, 1, null], [2, 1, 2, null], [3, 1, 2, 'hap'], [4, 2, null, null], [5, 2, null, 'aki'], [6, 3, null, 'aki'], [7, 3, null, 'aki']]);
    expect(c.chapters[6]).toMatchObject({ title: 'Alzheimer’s Disease', pages: { from: 70, to: null } });
    expect(c.notes).toEqual([
      { slug: 'approach', title: 'Approach to infection', chapter: 1, aliases: [], highYield: false, checks: 6 },
      { slug: 'cap', title: 'Community-acquired pneumonia', chapter: 2, aliases: ['CAP'], highYield: true, checks: 6 },
      { slug: 'hap', title: 'Hospital-acquired pneumonia', chapter: 2, aliases: [], highYield: true, checks: 6 },
      { slug: 'aki', title: 'Acute kidney injury', chapter: 4, aliases: ['AKI', 'acute renal failure'], highYield: true, checks: 6 },
    ]);
  });

  it('is what the one Find rule reads: a name, another name, a printed chapter name with no note, a part', () => {
    const c = { hash: HASH, ...contentsFrom(book()) };
    const rows = (q: string) => findInLibrary(c, q).rows.map((r) => (r.kind === 'note' ? r.slug : `ch ${r.chapter}`));
    expect(rows('pneumonia')).toEqual(['cap', 'hap']);
    expect(findInLibrary(c, 'renal failure').rows).toEqual([{ kind: 'note', slug: 'aki', chapter: 4, part: 2, also: 'acute renal failure', inChapter: false }]);
    expect(rows('endocarditis')).toEqual(['ch 3']);
    expect(rows('alzheimers')).toEqual(['ch 7']);
    expect(findInLibrary(c, 'kidney').parts).toEqual([2]);
  });

  it('a book with no parts puts every chapter in part 0 with no section', () => {
    const c = contentsFrom(book((b) => {
      b.parts = [];
      for (const x of b.chapters) Object.assign(x, { partNumber: null, sectionNumber: null });
    }));
    expect(c.parts).toEqual([]);
    expect(c.chapters.map((x) => [x.part, x.section])).toEqual(Array(7).fill([0, null]));
    expect(LibraryContents.parse({ hash: HASH, ...c }).notes).toHaveLength(4);
  });

  it('the states are every live note’s state, minutes and score, in book order, and agree with the part’s rows', () => {
    const i = input({ shelf: [entry('cap', { finishedAt: at, checksAnswered: 5, checksRight: 4 }), entry('aki', { readFraction: 0.5, placedAt: at })], finished: [{ slug: 'cap', date: '2026-12-10', readingSeconds: 720 }], today: '2026-12-11' });
    const s = statesFrom(i);
    expect(LibraryStates.parse(s)).toEqual(s);
    expect(s.notes).toEqual([
      { slug: 'approach', state: 'new', minutes: 12, minutesLeft: null, checksAnswered: 0, checksRight: 0 },
      { slug: 'cap', state: 'read', minutes: 12, minutesLeft: null, checksAnswered: 5, checksRight: 4 },
      { slug: 'hap', state: 'today', minutes: 12, minutesLeft: null, checksAnswered: 0, checksRight: 0 },
      { slug: 'aki', state: 'continue', minutes: 12, minutesLeft: 6, checksAnswered: 0, checksRight: 0 },
    ]);
    const rows = [1, 2, 3].flatMap((n) => partFrom(i, n)!.chapters.flatMap((c) => c.notes));
    expect(rows.map((n) => ({ slug: n.slug, state: n.state, minutes: n.minutes, minutesLeft: n.minutesLeft, checksAnswered: n.checksAnswered, checksRight: n.checksRight }))).toEqual(s.notes);
  });
});

describe('a chapter another chapter’s note covers (topic.alsoCovers)', () => {
  // AKI (ch 4) also covers ch 5; ch 4 itself and ch 1, which has its own note, are not listed as covered.
  const covering = book((b) => (b.chapters[3]!.topics = [topic('aki', 'Acute kidney injury', { alsoCovers: [5, 1] })]));

  it('a part names the covering note on the chapter, and no nearest note; the counts take it as a chapter with notes', () => {
    const two = partFrom(input({ book: covering }), 2)!;
    expect(LibraryPart.parse(two)).toEqual(two);
    expect(two.chapters[1]).toMatchObject({ number: 5, notes: [], coveredBy: { slug: 'aki', title: 'Acute kidney injury', chapter: 4, part: 2, minutes: 12 }, nearest: null });
    expect(two.chapters[0]!.coveredBy).toBeNull();
    expect(two.counts).toMatchObject({ notes: 1, chapters: 2, chaptersWithNotes: 2 });
    // A chapter with its own note is never covered.
    expect(partFrom(input({ book: covering }), 1)!.chapters[0]).toMatchObject({ coveredBy: null, notes: [{ slug: 'approach' }] });
    expect(homeFrom(input({ book: covering }), HASH).counts).toMatchObject({ notes: 4, chapters: 7, chaptersWithNotes: 4 });
  });

  it('when two live notes name one chapter, the first in book order covers it', () => {
    const both = book((b) => {
      b.chapters[1]!.topics[0]!.alsoCovers = [3];
      b.chapters[3]!.topics = [topic('aki', 'Acute kidney injury', { alsoCovers: [3] })];
    });
    expect(partFrom(input({ book: both }), 1)!.chapters[2]!.coveredBy?.slug).toBe('cap');
  });

  it('the contents Find reads say which note covers it, and its printed name finds that note', () => {
    const c = { hash: HASH, ...contentsFrom(covering) };
    expect(LibraryContents.parse(c)).toEqual(c);
    expect(c.chapters.map((x) => [x.number, x.coveredBy, x.nearest])).toEqual([[1, null, null], [2, null, null], [3, null, 'hap'], [4, null, null], [5, 'aki', null], [6, null, 'aki'], [7, null, 'aki']]);
    expect(findInLibrary(c, 'chronic kidney').rows).toEqual([{ kind: 'note', slug: 'aki', chapter: 5, part: 2, also: null, inChapter: true }]);
    // Found by its own name too, it is listed once, by its best match.
    expect(findInLibrary(c, 'kidney').rows).toEqual([{ kind: 'note', slug: 'aki', chapter: 4, part: 2, also: null, inChapter: false }]);
    expect(findInLibrary(c, '5').rows).toEqual([{ kind: 'note', slug: 'aki', chapter: 5, part: 2, also: null, inChapter: true }]);
    // A chapter's covering note must be one of the notes.
    expect(LibraryContents.safeParse({ ...c, chapters: c.chapters.map((x) => (x.number === 5 ? { ...x, coveredBy: 'nope' } : x)) }).success).toBe(false);
  });
});

describe('whether a row is metered: billing’s answer on every row, asked once (R1-186)', () => {
  it('a free doctor: every row metered but the taster, on Home’s rows and a part’s alike', () => {
    let asked = 0;
    const metered = (slug: string) => (asked++, slug !== 'cap');
    const h = homeFrom(input({ metered, shelf: [entry('hap', { readFraction: 0.5, placedAt: at })] }), HASH);
    // Once per note of the book (four), whatever the screen: billing's one read, mapped over the rows.
    expect(asked).toBe(4);
    expect(h.continue).toMatchObject({ slug: 'hap', metered: true });
    // cap is today's (not `new`), so "Where you stand" holds aki alone.
    expect(h.stand.first.map((r) => [r.slug, r.metered])).toEqual([['aki', true]]);
    // The taster carried on with is not metered.
    expect(homeFrom(input({ metered, shelf: [entry('cap', { readFraction: 0.5, placedAt: at })] }), HASH).continue).toMatchObject({ slug: 'cap', metered: false });
    const p = partFrom(input({ metered }), 1)!;
    expect(p.chapters.flatMap((c) => c.notes.map((n) => [n.slug, n.metered]))).toEqual([['approach', true], ['cap', false], ['hap', true]]);
  });

  it('a doctor with a plan: nothing is metered', () => {
    const p = partFrom(input({ metered: () => false }), 1)!;
    expect(p.chapters.flatMap((c) => c.notes.map((n) => n.metered))).toEqual([false, false, false]);
    expect(homeFrom(input({ metered: () => false }), HASH).stand.first.every((r) => !r.metered)).toBe(true);
  });
});
