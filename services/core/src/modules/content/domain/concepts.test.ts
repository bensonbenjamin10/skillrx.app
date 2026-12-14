import { TopicDocument, type TopicDocumentInput } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { conceptCheck, conceptRows, LINE_MAX, lineAround, rowLine, takenIssues } from './concepts';

/** A small note (fictional words): A teaches "alpha" in section One, links "beta" twice in two sections, Q names "alpha". */
const doc = (change: (d: TopicDocumentInput) => void = () => undefined) => {
  const d: TopicDocumentInput = {
    schemaVersion: 2,
    topic: { slug: 'a', title: 'A', book: 'b', chapter: 1, order: 0, highYield: false, segments: [{ segment: 'pg', minutes: 5 }, { segment: 'resident', minutes: 4 }] },
    source: { pages: { from: 1, to: 2 } },
    drafting: { model: 'editor', draftedAt: '2026-12-10T00:00:00Z' },
    blocks: [
      { type: 'text', id: 'intro', content: [{ text: 'Before any section, ' }, { text: 'beta', concept: 'beta' }, { text: '.' }] },
      { type: 'heading', id: 'h1', level: 1, text: 'One' },
      { type: 'text', id: 't1', content: 'Alpha is taught here.' },
      { type: 'list', id: 'l1', style: 'bullet', segments: ['pg'], items: [{ id: 'i1', text: [{ text: 'deep ' }, { text: 'beta', concept: 'beta' }] }] },
    ],
    questions: [
      {
        id: 'q1',
        stem: 'Which?',
        options: [{ key: 'A', text: 'a' }, { key: 'B', text: 'b' }],
        correct: 'A',
        explanation: { whyYourPickFeltRight: { B: 'b' }, whyRight: 'a', memoryCues: ['a'], allOptions: { A: 'a', B: 'b' } },
        difficulty: 'easy',
        teaches: ['t1'],
        concepts: ['alpha'],
      },
    ],
    concepts: [{ slug: 'alpha', name: 'Alpha', definition: [{ text: 'The ' }, { text: 'first', bold: true }, { text: ' letter.' }], block: 't1' }],
  };
  change(d);
  return TopicDocument.parse(d);
};

describe('concept rows of a live note (R1-20)', () => {
  it('its declarations, links with their part, section and depth, and the questions naming a concept', () => {
    const r = conceptRows(doc());
    expect(r.homes).toEqual([{ slug: 'alpha', blockId: 't1', section: 'One', name: 'Alpha', definition: [{ text: 'The ' }, { text: 'first', bold: true }, { text: ' letter.' }] }]);
    expect(r.links).toEqual([
      { slug: 'beta', blockId: 'intro', part: null, sectionId: '', section: null, line: 'Before any section, beta.', seq: 0, segments: null },
      { slug: 'beta', blockId: 'l1', part: 'i1', sectionId: 'h1', section: 'One', line: 'deep beta', seq: 1, segments: ['pg'] },
    ]);
    expect(r.questions).toEqual([{ slug: 'alpha', questionId: 'q1', correct: expect.any(String) }]);
  });

  it('a note with no concepts has no rows', () => {
    const r = conceptRows(doc((d) => {
      delete d.concepts;
      d.questions = [];
      d.blocks = [{ type: 'text', id: 't1', content: 'Plain.' }];
    }));
    expect(r).toEqual({ homes: [], links: [], questions: [] });
  });
});

describe('the words around a link', () => {
  it('a short paragraph is kept whole, its spaces made single', () => {
    expect(lineAround('One  two\nthree.', 4, 7)).toBe('One two three.');
  });

  it('a long one is cut at spaces around the link, with an ellipsis where words were left out', () => {
    const words = Array.from({ length: 80 }, (_, i) => `w${i}`).join(' ');
    const w40 = words.indexOf('w40');
    const line = lineAround(words, w40, w40 + 3);
    expect(line.length).toBeLessThanOrEqual(LINE_MAX);
    expect(line).toContain('w40');
    expect(line.startsWith('…w')).toBe(true);
    expect(line.endsWith('…')).toBe(true);
    expect(line).not.toMatch(/…\S*\s…|^…\d/);
    // Runs of spaces are squeezed, and the link stays the same words.
    const spaced = `${'a  '.repeat(60)}LINK${'  b'.repeat(60)}`;
    const at = spaced.indexOf('LINK');
    expect(lineAround(spaced, at, at + 4)).toContain('LINK');
    // At the start, nothing is cut before it.
    expect(lineAround(words, 0, 2).startsWith('w0 w1')).toBe(true);
  });
});

describe('the line of a link in a table cell: its row read across (design thread, 14 Dec 2026)', () => {
  it('a short row is read whole, cells joined with " · ", empty cells skipped', () => {
    expect(rowLine(['Meningococcal', ' Ceftriaxone  2 g IV ', '', '7 days'], 1, 1, 12)).toBe('Meningococcal · Ceftriaxone 2 g IV · 7 days');
  });

  it('a long row keeps the linked cell whole and drops the cells farthest from it first, marked "…"', () => {
    const cell = (n: number) => `c${n} ${'x'.repeat(30)}`;
    const cells = Array.from({ length: 8 }, (_, i) => (i === 4 ? 'LINKED cell' : cell(i)));
    const line = rowLine(cells, 4, 0, 6);
    expect(line.length).toBeLessThanOrEqual(LINE_MAX);
    expect(line).toContain(' · LINKED cell · ');
    // The nearest neighbours stay whole; the farthest go; each side that lost cells says so at its end.
    expect(line).toContain(cell(3));
    expect(line).toContain(cell(5));
    expect(line).not.toContain('c0 ');
    expect(line).not.toContain('c7 ');
    expect(line.startsWith('…')).toBe(true);
    expect(line.endsWith('…')).toBe(true);
  });

  it('only the last cell kept on a side is cut, at a word, and the linked cell never', () => {
    const words = (p: string) => Array.from({ length: 40 }, (_, i) => `${p}${i}`).join(' ');
    const line = rowLine([words('l'), 'LINKED', words('r')], 1, 0, 6);
    expect(line.length).toBeLessThanOrEqual(LINE_MAX);
    expect(line).toMatch(/^…l\d+ .* · LINKED · r0 .*r\d+…$/);
    // A cut keeps the words nearest the link: the left cell's last words, the right cell's first.
    expect(line).toContain('l39 · LINKED · r0');
    // A linked cell too long to stand whole is cut around the link like any other line.
    const long = `${'a '.repeat(100)}LINK${' b'.repeat(100)}`;
    const at = long.indexOf('LINK');
    expect(rowLine(['x', long], 1, at, at + 4)).toBe(lineAround(long, at, at + 4));
  });
});

describe("the admin's check against the live notes", () => {
  it('names links with no live home, homes taken by another note, and concepts the live version gave up', () => {
    const d = doc();
    const homes = [{ slug: 'alpha', topic: 'other', title: 'Other note' }];
    const c = conceptCheck(d, homes, ['alpha', 'gamma'], new Map([['gamma', 2]]));
    expect(c).toEqual({ declared: ['alpha'], notYetDefined: ['beta'], taken: homes, noLongerDeclared: [{ slug: 'gamma', linkedBy: 2 }] });
    // Its own home is not "taken".
    expect(conceptCheck(d, [{ slug: 'alpha', topic: 'a', title: 'A' }, { slug: 'beta', topic: 'z', title: 'Z' }], ['alpha'], new Map()).taken).toEqual([]);
    // A draft giving up a concept it still links, whose only home is this note: it is not defined after sign-off.
    const gives = doc((x) => {
      delete x.concepts;
      (x.blocks[2] as { content: unknown }).content = [{ text: 'Alpha', concept: 'alpha' }];
    });
    expect(conceptCheck(gives, [{ slug: 'alpha', topic: 'a', title: 'A' }], ['alpha'], new Map()).notYetDefined).toContain('alpha');
    expect(takenIssues(d, homes)).toEqual([{ path: 'concepts.0.slug', message: '"alpha" is already taught in "Other note" (other); a concept has one home note' }]);
  });
});
