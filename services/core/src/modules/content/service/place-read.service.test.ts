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

describe('the blocks a doctor writes on (ink)', () => {
  const h1 = b({ type: 'heading', id: 'h1', level: 1, text: 'One' });
  const v3 = [h1, text('Three words here.'), table];
  const v2 = [h1, text('Two words here.'), list('Read it')];
  const all = [
    { id: 'ver-5', version: 5, status: 'discarded', signOff: null },
    { id: 'ver-4', version: 4, status: 'draft', signOff: null },
    { id: 'ver-3', version: 3, status: 'published', signOff: { by: 'd' } },
    { id: 'ver-2', version: 2, status: 'published', signOff: { by: 'd' } },
    { id: 'ver-1', version: 1, status: 'published', signOff: null },
  ];
  const docs: Record<string, Block[]> = { 'ver-3': v3, 'ver-2': v2, 'ver-1': v2, 'ver-4': v3, 'ver-5': v3 };
  const read: string[] = [];
  const ink = (liveVersionId: string | null, versions = all) =>
    new PlaceReadService({
      find: async () => ({ topic: { liveVersionId }, versions }),
      document: async (id: string) => (read.push(id), docs[id] ? { topic: { title: 'N' }, blocks: docs[id], questions: [] } : null),
    } as unknown as Topics);

  it('gives the live version’s blocks asked for, with their section and the block before; a block it lacks is left out', async () => {
    read.length = 0;
    const a = (await ink('ver-3').inkBlocks('n', ['b-t', 'b-k', 'b-gone']))!;
    expect(read).toEqual(['ver-3']);
    expect(a.liveVersion).toBe(3);
    expect(a.at).toEqual({ version: 3, known: true });
    expect([...a.blocks.keys()]).toEqual(['b-t', 'b-k']);
    expect(a.blocks.get('b-k')).toMatchObject({ type: 'table', section: 'h1', after: 'b-t' });
    expect(a.blocks.get('b-t')!.print).toMatch(/^b1:[0-9a-f]{32}$/);
    expect((await ink('ver-3').inkBlocks('n', ['b-t'], 3))!.blocks.get('b-t')).toEqual(a.blocks.get('b-t'));
  });
  it('gives a published version since replaced, read from that version alone, with its own prints', async () => {
    read.length = 0;
    const a = (await ink('ver-3').inkBlocks('n', ['b-t', 'b-l', 'b-k'], 2))!;
    expect(read).toEqual(['ver-2']);
    expect(a).toMatchObject({ liveVersion: 3, at: { version: 2, known: true } });
    expect([...a.blocks.keys()]).toEqual(['b-t', 'b-l']);
    const now = (await ink('ver-3').inkBlocks('n', ['b-t']))!;
    expect(a.blocks.get('b-t')!.print).not.toBe(now.blocks.get('b-t')!.print);
  });
  it('a draft, a discarded draft, a version never signed off or never made is not known, and no document is read for it', async () => {
    read.length = 0;
    for (const v of [4, 5, 1, 9]) expect(await ink('ver-3').inkBlocks('n', ['b-t'], v)).toEqual({ liveVersion: 3, at: { version: v, known: false }, blocks: new Map() });
    expect(read).toEqual([]);
  });
  it('a withdrawn note still answers for the version she names (her queued ink is kept); with none named it is null', async () => {
    const a = (await ink(null).inkBlocks('n', ['b-t'], 3))!;
    expect(a).toMatchObject({ liveVersion: null, at: { version: 3, known: true } });
    expect([...a.blocks.keys()]).toEqual(['b-t']);
    expect(await ink(null).inkBlocks('n', ['b-t'])).toBeNull();
  });
  it('with no blocks asked, answers from the versions alone and reads no document (the list’s ETag)', async () => {
    read.length = 0;
    expect(await ink('ver-3').inkBlocks('n', [])).toEqual({ liveVersion: 3, at: { version: 3, known: true }, blocks: new Map() });
    expect(await ink('ver-3').inkBlocks('n', [], 4)).toEqual({ liveVersion: 3, at: { version: 4, known: false }, blocks: new Map() });
    expect(read).toEqual([]);
  });
  it('null for a note never published, or no note', async () => {
    expect(await ink(null, all.filter((v) => v.status !== 'published' || !v.signOff)).inkBlocks('n', ['b-t'], 4)).toBeNull();
    expect(await new PlaceReadService({ find: async () => null } as unknown as Topics).inkBlocks('n', ['b-t'], 3)).toBeNull();
  });
});
