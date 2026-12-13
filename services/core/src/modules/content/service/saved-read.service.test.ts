import { describe, expect, it } from 'vitest';
import type { SavedFact, Topics } from '../repository/topics';
import { SAVED_TITLE_MAX, SavedReadService, titleOf } from './saved-read.service';

const blocks = [
  { type: 'text', id: 'b-open', content: [{ text: 'Opening.' }] },
  { type: 'heading', id: 'h-1', level: 1, text: '1 · What counts as FUO' },
  { type: 'text', id: 'b-1', content: [{ text: 'Three weeks.' }] },
  { type: 'heading', id: 'h-1a', level: 2, text: 'In the elderly' },
  { type: 'text', id: 'b-2', content: [{ text: 'Think of giant cell arteritis.' }] },
];
const questions = [{ id: 'q-1', stem: [{ text: 'A fever for ' }, { text: 'three weeks', bold: true }, { text: '\n is called?' }] }];
const live = (signOff: unknown = { by: 'd' }) => ({ slug: 'fuo', version: { version: 3, signOff }, document: { topic: { title: 'Fever of unknown origin' }, blocks, questions } });
const service = (over: Partial<Topics>) => new SavedReadService({ live: async () => live(), savedFacts: async () => [], ...over } as unknown as Topics);

describe('titleOf', () => {
  it('joins spans into one line', () => {
    expect(titleOf(questions[0]!.stem)).toBe('A fever for three weeks is called?');
    expect(titleOf('  plain   text ')).toBe('plain text');
    expect(titleOf(null)).toBe('');
  });

  it('cuts a long stem on a word, with an ellipsis, inside the limit', () => {
    const cut = titleOf(Array.from({ length: 80 }, () => 'word').join(' '));
    expect(cut.length).toBeLessThanOrEqual(SAVED_TITLE_MAX);
    expect(cut.endsWith('word…')).toBe(true);
    expect(titleOf('x'.repeat(400))).toBe(`${'x'.repeat(SAVED_TITLE_MAX - 1)}…`);
    // Never through the middle of a character: 400 emoji are cut to 299 whole ones.
    expect(titleOf('😀'.repeat(400))).toBe(`${'😀'.repeat(SAVED_TITLE_MAX - 1)}…`);
    expect(titleOf('😀'.repeat(200))).toBe('😀'.repeat(200));
  });
});

describe('SavedReadService.anchorFor', () => {
  it('a block lands on its section, by the level-1 heading; the title has no number', async () => {
    const at = await service({}).anchorFor('fuo', { block: 'b-2' });
    expect(at).toEqual({ kind: 'found', anchor: { anchorId: 'h-1', title: 'What counts as FUO', topicTitle: 'Fever of unknown origin', version: 3 } });
  });

  it("a block above the first section lands on the note's opening, titled as the note", async () => {
    expect(await service({}).anchorFor('fuo', { block: 'b-open' })).toMatchObject({ kind: 'found', anchor: { anchorId: '', title: 'Fever of unknown origin' } });
  });

  it('a question is pinned by its id with its stem as plain text', async () => {
    expect(await service({}).anchorFor('fuo', { questionId: 'q-1' })).toMatchObject({ kind: 'found', anchor: { anchorId: 'q-1', title: 'A fever for three weeks is called?' } });
  });

  it('says apart a note that is not live and a live note without the block or question', async () => {
    expect(await service({}).anchorFor('fuo', { block: 'b-9' })).toEqual({ kind: 'absent' });
    expect(await service({}).anchorFor('fuo', { questionId: 'q-9' })).toEqual({ kind: 'absent' });
    expect(await service({ live: async () => null }).anchorFor('fuo', { block: 'b-1' })).toEqual({ kind: 'none' });
    expect(await service({ live: async () => live(null) as never }).anchorFor('fuo', { block: 'b-1' })).toEqual({ kind: 'none' });
  });
});

describe('SavedReadService.savedFacts', () => {
  const fact = (f: Partial<SavedFact>): SavedFact => ({ slug: 'fuo', kind: 'section', anchorId: 'h-1', topicTitle: 'Fever of unknown origin', found: null, ...f });

  it('gives each saved thing its words in the live note, or null when the note no longer has it', async () => {
    const s = service({
      savedFacts: async () => [fact({ found: '1 · What counts as FUO' }), fact({ anchorId: '', found: 'Fever of unknown origin' }), fact({ kind: 'question', anchorId: 'q-1', found: questions[0]!.stem }), fact({ anchorId: 'h-gone' })],
    });
    expect((await s.savedFacts([])).map((f) => f.title)).toEqual(['What counts as FUO', 'Fever of unknown origin', 'A fever for three weeks is called?', null]);
  });
});
