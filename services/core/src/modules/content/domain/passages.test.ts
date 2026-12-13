import type { Block, TopicDocument } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { blockPieces, embedText, PASSAGE_MAX_CHARS, passagesOf, sectionIds, splitText } from './passages';

const s = (text: string) => [{ text }];
const docOf = (blocks: unknown[], questions: unknown[] = []) => ({ topic: { title: 'Infective endocarditis' }, blocks, questions }) as unknown as TopicDocument;

describe('splitText', () => {
  it('keeps short text whole and splits long text at sentence ends, never past the limit', () => {
    expect(splitText('One. Two.')).toEqual(['One. Two.']);
    const long = Array.from({ length: 60 }, (_, i) => `Sentence number ${i} says something about fever.`).join(' ');
    const parts = splitText(long);
    expect(parts.length).toBeGreaterThan(1);
    expect(parts.every((p) => p.length <= PASSAGE_MAX_CHARS && /\.$/.test(p))).toBe(true);
    expect(parts.join(' ')).toBe(long);
  });
  it('cuts a sentence longer than the limit at a space', () => {
    const words = Array.from({ length: 400 }, () => 'word').join(' ');
    expect(splitText(words).every((p) => p.length <= PASSAGE_MAX_CHARS && !p.startsWith(' '))).toBe(true);
  });
});

describe('blockPieces', () => {
  it('cuts a list into item groups that start at an item id, and an algorithm by node', () => {
    const items = Array.from({ length: 30 }, (_, i) => ({ id: `i${i + 1}`, text: s(`Item ${i + 1} ${'x'.repeat(80)}`) }));
    const list = blockPieces({ type: 'list', id: 'b', style: 'bullet', items } as unknown as Block);
    expect(list.length).toBeGreaterThan(1);
    expect(list[0]!.part).toBe('i1');
    expect(list.every((p) => p.text.length <= PASSAGE_MAX_CHARS)).toBe(true);
    const algo = blockPieces({ type: 'algorithm', id: 'a', title: 'Fever work-up', nodes: [{ id: 'n1', text: 'Blood cultures', branches: [{ label: 'positive', outcome: 'Echo' }] }] } as unknown as Block);
    expect(algo).toEqual([{ part: 'n1', text: 'Fever work-up\nBlood cultures [positive: Echo]' }]);
  });
  it('reads pictures by title, caption, alt and labels, videos by title and chapters, lessons by their words', () => {
    expect(blockPieces({ type: 'labelled-image', id: 'l', title: 'TEE', alt: 'Echo of the mitral valve', caption: s('A vegetation'), labels: [{ id: 'v', text: 'Vegetation', detail: s('mobile mass') }] } as unknown as Block)[0]!.text).toBe(
      'TEE\nA vegetation\nEcho of the mitral valve\nVegetation: mobile mass',
    );
    expect(blockPieces({ type: 'video', id: 'v', title: 'Murmur', chapters: [{ id: 'c', from: 0, to: 9, title: 'Listen at the apex' }] } as unknown as Block)[0]!.text).toBe('Murmur\nListen at the apex');
    expect(blockPieces({ type: 'active-lesson', id: 'al', title: 'Duke', intro: 'Sort a case', fallback: s('Major criteria are…'), steps: [] } as unknown as Block)[0]!.text).toBe('Duke\nSort a case\nMajor criteria are…');
  });
  it('gives nothing for a media slot or a placed question', () => {
    expect(blockPieces({ type: 'media-slot', id: 'm' } as unknown as Block)).toEqual([]);
    expect(blockPieces({ type: 'question', id: 'q', questionId: 'q1' } as unknown as Block)).toEqual([]);
  });
});

describe('passagesOf', () => {
  it('names each passage’s section, keeps pages and depths, and indexes placed questions under their section', () => {
    const doc = docOf(
      [
        { type: 'heading', id: 'h1', level: 1, text: 'Diagnosis' },
        { type: 'heading', id: 'h2', level: 2, text: 'Duke criteria' },
        { type: 'pearl', id: 'p', page: { from: 1045, to: 1046 }, segments: ['pg'], content: s('Two positive cultures.') },
        { type: 'question', id: 'qb', questionId: 'q1', segments: ['pg'] },
        { type: 'heading', id: 'h3', level: 1, text: 'Treatment' },
        { type: 'text', id: 't', content: s('Four to six weeks.') },
      ],
      [{ id: 'q1', stem: s('Which criterion is major?'), options: [{ key: 'A', text: s('Secret answer') }] }],
    );
    const ps = passagesOf(doc);
    expect(ps.find((p) => p.anchorId === 'p')).toMatchObject({ section: 'Diagnosis › Duke criteria', pageFrom: 1045, pageTo: 1046, segments: ['pg'], seq: 0 });
    expect(ps.find((p) => p.anchorId === 't')!.section).toBe('Treatment');
    expect(ps.find((p) => p.anchorId === 'q1')).toMatchObject({ kind: 'question', text: 'Which criterion is major?', section: 'Diagnosis › Duke criteria', segments: ['pg'] });
    expect(JSON.stringify(ps)).not.toContain('Secret answer');
    expect(ps.find((p) => p.anchorId === 'p')!.embedText).toBe(embedText('Infective endocarditis', 'Diagnosis › Duke criteria', 'Two positive cultures.'));
  });
  it('keeps a case to its presentation and first step: the first step’s question lives with the case, later ones are left out', () => {
    const doc = docOf(
      [
        { type: 'heading', id: 'h1', level: 1, text: 'Cases' },
        {
          type: 'case',
          id: 'c',
          page: { from: 1050, to: 1050 },
          segments: ['resident'],
          title: 'Fever and a murmur',
          presentation: s('A 40-year-old with fever.'),
          steps: [
            { id: 's1', prompt: s('What first?'), questionId: 'q1', reveal: s('Cultures grew S. aureus.') },
            { id: 's2', prompt: s('Given S. aureus, what next?'), questionId: 'q2', reveal: s('TEE showed an abscess.') },
          ],
        },
      ],
      [
        { id: 'q1', stem: s('Which test first?'), options: [{ key: 'A', text: s('x') }] },
        { id: 'q2', stem: s('The cultures grew S. aureus. Which next?'), options: [{ key: 'A', text: s('x') }] },
      ],
    );
    const ps = passagesOf(doc);
    const text = JSON.stringify(ps);
    expect(text).not.toContain('S. aureus');
    expect(text).not.toContain('abscess');
    expect(ps.find((p) => p.anchorId === 'c')!.text).toBe('Fever and a murmur\nA 40-year-old with fever.\nWhat first?');
    expect(ps.find((p) => p.anchorId === 'q1')).toMatchObject({ section: 'Cases', segments: ['resident'], pageFrom: 1050, pageTo: 1050 });
    expect(ps.find((p) => p.anchorId === 'q2')).toBeUndefined();
  });
});

describe('a passage’s section (what Saved search narrows by)', () => {
  const blocks = [
    { type: 'text', id: 'open', content: s('Before any heading.') },
    { type: 'heading', id: 'h1', level: 1, text: '1 · Diagnosis' },
    { type: 'heading', id: 'h2', level: 2, text: 'Duke criteria' },
    { type: 'table', id: 'tb', columns: ['Sign', 'Means'], rows: [{ id: 'r1', cells: [s('Roth spots'), s('Minor')] }, { id: 'r2', cells: [s('Osler nodes'), s('Minor')] }] },
    { type: 'question', id: 'qb', questionId: 'q1' },
    { type: 'heading', id: 'h3', level: 1, text: '2 · Treatment' },
    { type: 'text', id: 't', content: s('Four to six weeks.') },
  ];
  it('is the level-1 heading above it, the heading itself included, and the opening before the first one', () => {
    expect([...sectionIds(blocks)]).toEqual([['open', ''], ['h1', 'h1'], ['h2', 'h1'], ['tb', 'h1'], ['qb', 'h1'], ['h3', 'h3'], ['t', 'h3']]);
  });
  it('is on every block passage, the same for each row of a table; a question has none', () => {
    const ps = passagesOf(docOf(blocks, [{ id: 'q1', stem: s('Which sign is major?'), options: [] }]));
    const of = (anchor: string) => ps.filter((p) => p.anchorId === anchor).map((p) => p.sectionId);
    expect([of('open'), of('h1'), of('h2'), of('tb'), of('t'), of('q1')]).toEqual([[''], ['h1'], ['h1'], ['h1', 'h1'], ['h3'], [null]]);
  });
});
