import type { Block } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { placeWords } from '../domain/grounding-places';
import type { Topics } from '../repository/topics';
import { PlaceReadService, printOf } from './place-read.service';

const b = (x: unknown) => x as Block;
const text = (words: string) => b({ type: 'text', id: 'b-t', content: [{ text: words }] });
const list = (second: string) => b({ type: 'list', id: 'b-l', style: 'bullet', items: [{ id: 'i1', text: [{ text: 'Write the fixture' }] }, { id: 'i2', text: [{ text: second }] }] });
const table = b({ type: 'table', id: 'b-k', columns: ['Kind', 'Used for'], rows: [{ id: 'r1', cells: [[{ text: 'Fixture' }], [{ text: 'Tests' }]] }, { id: 'r2', cells: [[{ text: 'Seed' }], [{ text: 'Local databases' }]] }] });
const video = b({ type: 'video', id: 'b-v', title: 'TEE', durationSec: 372, chapters: [{ id: 'c1', title: 'The vegetation', startSec: 0 }] });
const story = b({ type: 'case', id: 'b-c', title: 'c', presentation: [{ text: 'A man with fever.' }], steps: [{ id: 's1', prompt: [{ text: 'What next?' }], reveal: [] }, { id: 's2', prompt: [{ text: 'And then?' }], reveal: [] }] });
const at = (block: string, part: string | null = null, range: [number, number] | null = null, cell: number | null = null) => ({ block, part, cell, range });
const sel = (part: string | null = null, range: [number, number] | null = null, cell: number | null = null) => ({ part, cell, range });

const live = (blocks: Block[], version = 3, signOff: unknown = { by: 'd' }) => ({ slug: 'n', version: { version, signOff }, document: { topic: { title: 'N' }, blocks, questions: [] } });
const service = (blocks: Block[] | null, version = 3, signOff: unknown = { by: 'd' }) => new PlaceReadService({ live: async () => (blocks ? live(blocks, version, signOff) : null) } as unknown as Topics);
const SENTENCE = 'A fixture is fixed sample data that a test reads.';

describe('the words under a highlight', () => {
  it('a range gives its words; a whole block, row, cell, item, chapter or case step is its own place and gives none', () => {
    expect(placeWords(text(SENTENCE), sel(null, [13, 30]))).toEqual({ ok: true, words: 'fixed sample data' });
    expect(placeWords(table, sel('r2', [0, 5], 1))).toEqual({ ok: true, words: 'Local' });
    for (const [block, s] of [[text(SENTENCE), sel()], [list('Read it'), sel('i2')], [table, sel('r2')], [table, sel('r2', null, 1)], [video, sel()], [video, sel('c1')], [story, sel('s2')]] as const) expect(placeWords(block, s)).toEqual({ ok: true, words: null });
  });
  it('a part, cell or range the block does not have is no place', () => {
    for (const [block, s] of [[list('Read it'), sel('i9')], [table, sel('r2', null, 5)], [table, sel('r2', [0, 3])], [text(SENTENCE), sel(null, [40, 400])], [video, sel('c9')], [video, sel(null, [0, 3])]] as const) expect(placeWords(block, s)).toEqual({ ok: false });
  });
});

describe('the fingerprint of the words', () => {
  it('is pinned: a change to how words are cut or hashed must be a new version, not a silent change', () => {
    expect(printOf('fixed sample data')).toBe('v1:1588deff90eb67e402e00ac6939741e4');
  });
  it('is the same for the same words anywhere, and another for other words', () => {
    expect(printOf('Local')).toBe(printOf('Local'));
    expect(printOf('Local')).not.toBe(printOf('local'));
    expect(printOf('Local')).toMatch(/^v1:[0-9a-f]{32}$/);
  });
});

describe('PlaceReadService.places', () => {
  it('answers each place asked, in order, with the live version', async () => {
    const got = await service([text(SENTENCE), table, list('Read it in a test')]).places('n', [at('b-t', null, [13, 30]), at('b-l', 'i2'), at('b-k', 'r9'), at('b-none'), at('b-k', 'r2', [0, 5], 1)]);
    expect(got).toEqual({ version: 3, places: [{ ok: true, print: printOf('fixed sample data') }, { ok: true, print: null }, { ok: false }, { ok: false }, { ok: true, print: printOf('Local') }] });
  });
  it('a note that is not live, or not signed off, answers nothing', async () => {
    expect(await service(null).places('n', [at('b-t')])).toBeNull();
    expect(await service([text(SENTENCE)], 3, null).places('n', [at('b-t')])).toBeNull();
  });
  it('an edit inside a list leaves a mark on the list and on its other items where they were', async () => {
    const before = await service([list('Read it in a test')]).places('n', [at('b-l'), at('b-l', 'i1'), at('b-l', 'i2')]);
    const after = await service([list('Read it in a test, twice')], 4).places('n', [at('b-l'), at('b-l', 'i1'), at('b-l', 'i2')]);
    expect(after!.places).toEqual(before!.places);
  });
  it('a range tells whether the same words are still there: the same after an edit behind it, another after one before it', async () => {
    const range = [at('b-t', null, [13, 30])];
    const first = (await service([text(SENTENCE)]).places('n', range))!.places[0];
    expect((await service([text(`${SENTENCE} Always.`)], 4).places('n', range))!.places[0]).toEqual(first);
    expect((await service([text(`So: ${SENTENCE}`)], 4).places('n', range))!.places[0]).not.toEqual(first);
    expect((await service([text('Short.')], 4).places('n', range))!.places[0]).toEqual({ ok: false });
  });
});
