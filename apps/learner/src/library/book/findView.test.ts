import { findInLibrary } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { contents21e } from '@skillrx/contracts/fixtures/library-21e';
import { chapterOf, findBlocks, foundCount, partsIn, statesOf, type FindBlock } from './findView';

const st = statesOf({ notes: [{ slug: 'acute-kidney-injury', state: 'continue', minutes: 12, minutesLeft: 7, checksAnswered: 0, checksRight: 0 }] });
const blocks = (q: string, open: string[] = [], part: number | null = null) => findBlocks(contents21e, findInLibrary(contents21e, q, part === null ? {} : { part }), q, st, new Set(open), part);
const text = (b: FindBlock[]) =>
  b.map((x) => (x.kind === 'row' ? (x.row.kind === 'part' ? `part ${x.row.number}` : `${x.row.kind}: ${'title' in x.row ? x.row.title : ''} | ${'line' in x.row ? x.row.line : ''}${x.row.kind === 'note' && x.row.also ? ` | ${x.row.also.text}` : ''}`) : `${x.kind}: ${x.text}`));

describe('Find’s results', () => {
  it('finds a note by its alias, with the doctor’s minutes left', () => {
    expect(text(blocks('AKI'))).toEqual(['head: In the contents · 1', 'note: Acute kidney injury | Part 9 · Ch 310 · 7 min left | Also called AKI']);
    const b = blocks('AKI')[1];
    expect(b?.kind === 'row' && b.row.kind === 'note' && b.row.also?.marks).toEqual([[12, 15]]);
  });
  it('says the page that holds a chapter', () => {
    const t = text(blocks('p 2300'));
    expect(t[0]).toBe('head: Page 2300 is in');
    expect(t[1]).toMatch(/Ch 310 · pp /);
  });
  it('gives a part, then its sections', () => {
    expect(text(blocks('part 5'))).toEqual(['head: Part', 'part 5', 'head: Sections in Part 5 · 19', 'more: Open Sections']);
  });
  it('lists a covered chapter as the note that covers it, placed and opened where the note itself sits', () => {
    // Fictional: AKI (Part 9, Ch 310) also covers Ch 139 of Part 5.
    const covered = { ...contents21e, chapters: contents21e.chapters.map((x) => (x.number === 139 ? { ...x, coveredBy: 'acute-kidney-injury', nearest: null } : x)) };
    const b = findBlocks(covered, findInLibrary(covered, '139'), '139', st, new Set(), null);
    const row = b.find((x) => x.kind === 'row')!;
    expect(row.kind === 'row' && row.row).toMatchObject({ kind: 'note', slug: 'acute-kidney-injury', part: 9, chapter: 310, line: 'Part 9 · Ch 310 · 7 min left', also: { text: `In Ch 139 · ${covered.chapters.find((x) => x.number === 139)!.title}` } });
  });
  it('lists a chapter with no note as itself', () => {
    const t = text(blocks('139'));
    expect(t[1]).toMatch(/^chapter: .* \| Part 5 · Ch 139 · pp \d+–\d+ · no note yet$/);
  });
  it('lists a number as its chapter, then the chapters that begin with it, three until Show all (LibFindPortrait)', () => {
    const t = text(blocks('13'));
    expect(t[0]).toBe('head: Chapter 13');
    expect(t).toContain('head: Chapters 130 to 139');
    expect(t[t.length - 1]).toBe('more: Show all 10, chapters 130 to 139');
    expect(t.filter((x) => !x.startsWith('head') && !x.startsWith('more')).length).toBe(1 + 3);
    expect(text(blocks('13', ['rows-3'])).some((x) => x.startsWith('more'))).toBe(false);
    const one = text(blocks('1'));
    expect(one.filter((x) => x.startsWith('head'))).toEqual(['head: Chapter 1', 'head: Chapters 10 to 19', 'head: Chapters 100 to 199']);
    // Ch 126 has two notes: the group still counts a hundred chapters.
    expect(one).toContain('more: Show all 100, chapters 100 to 199');
  });
  it('groups a common word by part, three each', () => {
    const t = text(blocks('infection'));
    expect(t).toContain('head: Notes and chapters · ' + findInLibrary(contents21e, 'infection').rows.length);
    expect(t.some((x) => /^eyebrow: PART 5 · INFECTIOUS DISEASES · \d+$/.test(x))).toBe(true);
    expect(t.some((x) => /^eyebrow: \d+ MORE IN \d+ OTHER PARTS?$/.test(x))).toBe(true);
  });
  it('drops the part from a row inside one part', () => {
    const t = text(blocks('meningitis', [], 5));
    expect(t.every((x) => !x.includes('Part 5 · Ch'))).toBe(true);
  });
  it('builds a chapter’s card with its nearest note', () => {
    const c = chapterOf(contents21e, 139, st);
    expect(c?.part).toBe(5);
    expect(c?.chapter.nearest?.slug).toBe('acute-meningitis');
  });
  it('counts what another book of the subject holds', () => {
    const count = (q: string) => foundCount(findInLibrary(contents21e, q));
    expect(count('AKI')).toEqual({ n: 1, text: '1 note' });
    expect(count('139')).toEqual({ n: 1, text: '1 result' });
    expect(count('part 5')).toEqual({ n: 1, text: '1 result' });
    expect(count('zzzz')).toEqual({ n: 0, text: '0 notes' });
    expect(count('a')).toBeNull();
  });
  it('counts a book’s parts from its contents, when its Home is not on the page', () => {
    const read = statesOf({ notes: [{ slug: 'acute-kidney-injury', state: 'read', minutes: 12, minutesLeft: null, checksAnswered: 0, checksRight: 0 }] });
    const parts = partsIn(contents21e, read);
    expect(parts.map((p) => p.number)).toEqual(contents21e.parts.map((p) => p.number));
    expect(parts.reduce((n, p) => n + p.counts.read, 0)).toBe(1);
    expect(parts.find((p) => p.number === 9)!.counts.read).toBe(1);
    expect(parts.reduce((n, p) => n + p.counts.notes, 0)).toBe(contents21e.notes.length);
  });
});
