import { SEARCH_CURSOR_MAX, SEARCH_PAGE } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { type KeywordRow, type MeaningRow, SearchLegFailed, type SearchReads } from '../repository/search-reads';
import { bodyOf, SearchReadService } from './search-read.service';

const hit = (key: string, topicSlug: string) => ({ key, topicSlug, topicTitle: 'T', chapterNumber: 1, chapterTitle: 'C', kind: 'block' as const, anchorId: key, part: null, blockType: 'text', section: null, text: 'x', pageFrom: null, bookShortLabel: 'B' });
const kw = (key: string, topicSlug = 'a'): KeywordRow => ({ ...hit(key, topicSlug), strong: true, whole: true, embedModel: 'm', rank: 1 });
const mn = (key: string, topicSlug = 'a'): MeaningRow => ({ ...hit(key, topicSlug), distance: 0.3 });
const reads = (keyword: () => Promise<KeywordRow[]>, meaning: () => Promise<MeaningRow[]>, blockTitles: SearchReads['blockTitles'] = async () => new Map()): SearchReads => ({ bookTitle: async () => null, quick: async () => [], keyword, meaning, blockTitles });
const down = async () => {
  throw new SearchLegFailed('down');
};
const scope = { specialtyId: 's', segment: null };
const vector = { vector: [1], model: 'm' };

describe('passages for Rx (R1-21)', () => {
  it('merges the legs keyword first, one hit per block, without the note Rx already holds', async () => {
    const s = new SearchReadService(reads(async () => [kw('k1'), kw('k2', 'open')], async () => [mn('k1'), mn('m1')]));
    const out = await s.passages(scope, 'ferritin', vector, 5, 'open');
    expect([out.hits.map((h) => h.key), out.failed]).toEqual([['k1', 'm1'], false]);
  });
  it('gives every row of a chosen block that a leg found, once each, within the caps (a comparison needs both rows)', async () => {
    const row = <T extends { part: string | null; text: string }>(h: T, part: string, text = part): T => ({ ...h, part, text });
    const keyword = async () => [row(kw('table'), 'r1'), kw('k2'), row(kw('table'), 'r2')];
    const meaning = async () => [row(mn('table'), 'r2'), row(mn('table'), 'r3'), mn('m1')];
    const out = await new SearchReadService(reads(keyword, meaning)).passages(scope, 'prerenal intrinsic', vector, 2, null);
    expect(out.hits.map((h) => `${h.key}#${h.part}`)).toEqual(['table#r1', 'table#r2', 'table#r3', 'k2#null']);
    // At most eight rows of one block, and 16,000 characters in all: a long row past the budget is left out.
    const parts = ['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7', 'r8', 'r9'];
    const many = async () => parts.map((p) => row(kw('table'), p));
    expect((await new SearchReadService(reads(many, async () => [])).passages(scope, 'x y', vector, 2, null)).hits).toHaveLength(8);
    // A plain-words question: every keyword row holds only some of the words, and the block is there for the row
    // the meaning leg found. That row comes first and is never the one the cap drops.
    const someWords = async () => parts.map((p) => ({ ...row(kw('table'), p), strong: false, whole: false }));
    const near = await new SearchReadService(reads(someWords, async () => [row(mn('table'), 'r9')])).passages(scope, 'x y', vector, 2, null);
    expect(near.hits.map((h) => h.part)).toEqual(['r9', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7']);
    const long = async () => [row(kw('a'), 'r1', 'x'.repeat(9000)), row(kw('b'), 'r1', 'y'.repeat(9000)), row(kw('c'), 'r1', 'short')];
    expect((await new SearchReadService(reads(long, async () => [])).passages(scope, 'x y', vector, 3, null)).hits.map((h) => h.key)).toEqual(['a']);
  });
  it('one failed leg only narrows; no leg answering is "failed", never "nothing found"', async () => {
    expect(await new SearchReadService(reads(down, async () => [mn('m1')])).passages(scope, 'ferritin', vector, 5, null)).toMatchObject({ failed: false, hits: [{ key: 'm1' }] });
    expect(await new SearchReadService(reads(async () => [], down)).passages(scope, 'ferritin', vector, 5, null)).toEqual({ hits: [], failed: false });
    expect(await new SearchReadService(reads(down, down)).passages(scope, 'ferritin', vector, 5, null)).toEqual({ hits: [], failed: true });
    expect(await new SearchReadService(reads(down, down)).passages(scope, 'ferritin', null, 5, null)).toEqual({ hits: [], failed: true });
  });
  it('no words and no vector (the opening questions) asks nothing and fails nothing', async () => {
    expect(await new SearchReadService(reads(down, down)).passages(scope, '', null, 5, null)).toEqual({ hits: [], failed: false });
  });
});

describe('some of the words (the staging eval, 13 Dec 2026)', () => {
  const some = (key: string, embedModel: string | null = 'm'): KeywordRow => ({ ...kw(key), strong: false, whole: false, embedModel });
  const keys = async (r: SearchReads, v: typeof vector | null = vector) => (await new SearchReadService(r).passages(scope, 'duke criteria', v, 5, null)).hits.map((h) => h.key);

  it('count alone only while the meaning leg did not run, or for a passage it cannot read', async () => {
    const keyword = async () => [kw('every'), some('some'), some('near'), some('no-vector', null), some('old-model', 'other')];
    // The leg ran: a some-words block must also be near in meaning.
    expect(await keys(reads(keyword, async () => [mn('near')]))).toEqual(['every', 'near', 'no-vector', 'old-model']);
    // It failed, or there was no vector: the words are all there is.
    expect(await keys(reads(keyword, down))).toEqual(['every', 'near', 'no-vector', 'old-model', 'some']);
    expect(await keys(reads(keyword, down), null)).toEqual(['every', 'near', 'no-vector', 'old-model', 'some']);
  });
  it('Rx reads to its own looser floor; Search keeps the tight one', async () => {
    const floors: number[] = [];
    const r = reads(async () => [], async (...a: unknown[]) => (floors.push(a[4] as number), []));
    const s = new SearchReadService(r);
    await s.passages(scope, 'duke criteria', vector, 5, null);
    await s.notes(scope, 'duke criteria', Promise.resolve(vector), { preview: true, offset: 0 });
    expect(floors).toEqual([0.45, 0.38]);
  });
  it('question stems keep their some-words hits while the meaning leg runs', async () => {
    const r = reads(async () => [some('stem')], async () => []);
    expect((await new SearchReadService(r).questions(scope, 'duke criteria', Promise.resolve(vector), { preview: true, offset: 0 })).items).toHaveLength(1);
    expect((await new SearchReadService(r).notes(scope, 'duke criteria', Promise.resolve(vector), { preview: true, offset: 0 })).items).toHaveLength(0);
  });
});

describe('inside what a doctor saved (R1-22)', () => {
  type Kind = 'block' | 'question';
  const stem = <T extends object>(h: T): T => ({ ...h, kind: 'question' as const, blockType: 'question' });
  const some = <T extends KeywordRow>(h: T): T => ({ ...h, strong: false, whole: false });
  /** Each leg answers per kind, and what it was narrowed to is kept. */
  const fake = (keyword: Record<Kind, () => Promise<KeywordRow[]>>, meaning: Record<Kind, () => Promise<MeaningRow[]>>) => {
    const asked: Array<[string, Kind, unknown]> = [];
    const r: SearchReads = {
      bookTitle: async () => null,
      quick: async () => [],
      keyword: (_s, kind, _q, _l, within) => (asked.push(['keyword', kind, within]), keyword[kind]()),
      meaning: (_s, kind, _v, _m, _f, _l, within) => (asked.push(['meaning', kind, within]), meaning[kind]()),
      blockTitles: async () => new Map(),
    };
    return { asked, s: new SearchReadService(r) };
  };
  const none = async () => [];
  const sections = [{ slug: 'a', id: 'h1' }];
  const questions = [{ slug: 'a', id: 'q1' }];
  const saved = (s: SearchReadService, within: { sections: typeof sections; questions: typeof questions }, offset = 0) => s.saved(scope, 'duke criteria', Promise.resolve(vector), offset, within);

  it('a kind with nothing saved runs no leg and is not a failure; nothing saved at all asks nothing', async () => {
    const { asked, s } = fake({ block: async () => [kw('b1')], question: down }, { block: none, question: down });
    expect(await saved(s, { sections, questions: [] })).toMatchObject({ state: 'ok', items: [{ kind: 'note', anchor: { block: 'b1' } }], meaningFailed: false, partial: false });
    expect(asked).toEqual([['keyword', 'block', sections], ['meaning', 'block', sections]]);
    // The same the other way round: only questions saved, and the block legs (down here) are never asked.
    const q = fake({ block: down, question: async () => [stem(kw('q1'))] }, { block: down, question: none });
    expect(await saved(q.s, { sections: [], questions })).toMatchObject({ state: 'ok', items: [{ kind: 'question', questionId: 'q1' }], meaningFailed: false, partial: false });
    expect(q.asked.map((a) => a[1])).toEqual(['question', 'question']);
    asked.length = 0;
    expect(await saved(s, { sections: [], questions: [] })).toEqual({ state: 'no_match', items: [], next: null, meaningFailed: false, partial: false });
    expect(asked).toEqual([]);
  });
  it('is one list of both kinds: a stem with every word comes before a block with only some, which needs the meaning leg', async () => {
    const keyword = { block: async () => [some(kw('far')), some(kw('near'))], question: async () => [stem(kw('q-every')), stem(some(kw('q-some')))] };
    const { s } = fake(keyword, { block: async () => [mn('near')], question: none });
    const r = await saved(s, { sections, questions });
    expect(r.items.map((i) => (i.kind === 'note' ? i.anchor.block : i.questionId))).toEqual(['q-every', 'near', 'q-some']);
    expect(r.items.map((i) => i.kind)).toEqual(['question', 'note', 'question']);
  });
  it('never says "nothing" for a kind it could not search: unavailable, or a short list marked partial', async () => {
    const blocksDown = { keyword: { block: down, question: none }, meaning: { block: down, question: none } };
    expect(await saved(fake(blocksDown.keyword, blocksDown.meaning).s, { sections, questions })).toMatchObject({ state: 'unavailable', items: [] });
    const oneFound = fake({ block: down, question: async () => [stem(kw('q1'))] }, { block: down, question: none });
    expect(await saved(oneFound.s, { sections, questions })).toMatchObject({ state: 'ok', items: [{ kind: 'question', questionId: 'q1' }], partial: true, meaningFailed: true });
    // Every kind answered and found nothing: that is a real "nothing".
    expect(await saved(fake({ block: none, question: none }, { block: none, question: none }).s, { sections, questions })).toMatchObject({ state: 'no_match', partial: false });
    // Only the keyword leg of one kind failed: its meaning leg answered, so the kind was searched.
    expect(await saved(fake({ block: down, question: none }, { block: none, question: none }).s, { sections, questions })).toMatchObject({ state: 'no_match', partial: false, meaningFailed: false });
  });
  it('pages the joined list without repeats and stops at the deepest page', async () => {
    const many = (n: number, k: Kind) => async () => Array.from({ length: n }, (_, i) => ({ ...(k === 'block' ? kw(`b${i}`) : stem(kw(`q${i}`))), rank: 1 - i / 1000 }));
    const { s } = fake({ block: many(150, 'block'), question: many(150, 'question') }, { block: none, question: none });
    const id = (i: { kind: string } & Record<string, unknown>) => (i.kind === 'note' ? (i.anchor as { block: string }).block : (i.questionId as string));
    const seen = new Set<string>();
    let offset: number | null = 0;
    let pages = 0;
    while (offset !== null) {
      const r = await saved(s, { sections, questions }, offset);
      for (const i of r.items) {
        expect(seen.has(id(i))).toBe(false);
        seen.add(id(i));
      }
      offset = r.next === null ? null : Number(r.next);
      pages++;
    }
    expect(seen.size).toBe(SEARCH_CURSOR_MAX + SEARCH_PAGE);
    expect(pages).toBe(SEARCH_CURSOR_MAX / SEARCH_PAGE + 1);
  });
});

describe('a callout’s own title on a note hit (design pass on the Search screen, 14 Dec 2026)', () => {
  const trap = (key: string, text: string, topic = 'a'): KeywordRow => ({ ...kw(key, topic), blockType: 'trap', text });
  const TITLE = 'Still’s is a diagnosis of exclusion';
  const first = { preview: true, offset: 0 };

  it('the title is sent apart, with her words marked in it, and the passage is cut from the callout’s body', async () => {
    const asked: unknown[] = [];
    const s = new SearchReadService(
      reads(
        async () => [trap('t1', `${TITLE}: Very high ferritin supports it but does not prove it.`), kw('p1'), trap('t2', 'A trap with no title of its own.', 'b')],
        async () => [],
        async (blocks) => (asked.push(blocks), new Map([['a:t1', TITLE]])),
      ),
    );
    const out = await s.notes(scope, 'ferritin exclusion', Promise.resolve(null), first);
    // Only the callouts among the rows shown are asked about, in one read.
    expect(asked).toHaveLength(1);
    expect(asked[0]).toEqual(expect.arrayContaining([{ slug: 'a', block: 't1' }, { slug: 'b', block: 't2' }]));
    expect(asked[0]).toHaveLength(2);
    const [one, plain, untitled] = ['t1', 'p1', 't2'].map((b) => out.items.find((i) => i.anchor.block === b));
    expect(one!.blockTitle).toEqual({ text: TITLE, matches: [[26, 35]] });
    expect([one!.excerpt, one!.matches]).toEqual(['Very high ferritin supports it but does not prove it.', [[10, 18]]]);
    // A plain passage, and a callout with no title, keep their section's name: null.
    expect([plain!.blockTitle, untitled!.blockTitle, untitled!.excerpt]).toEqual([null, null, 'A trap with no title of its own.']);
  });

  it('a later passage of a long callout keeps its words and still carries the title; no callout shown asks nothing', async () => {
    let calls = 0;
    const titles = async () => (calls++, new Map([['a:t1', TITLE]]));
    const later = await new SearchReadService(reads(async () => [trap('t1', 'so the fever chart alone is never enough.')], async () => [], titles)).notes(scope, 'fever', Promise.resolve(null), first);
    expect([later.items[0]!.blockTitle?.text, later.items[0]!.excerpt]).toEqual([TITLE, 'so the fever chart alone is never enough.']);
    await new SearchReadService(reads(async () => [kw('p1')], async () => [], titles)).notes(scope, 'x', Promise.resolve(null), first);
    expect(calls).toBe(1);
  });

  it('a read of the titles that fails costs only the titles; inside Saved the title is sent too', async () => {
    const rows = async () => [trap('t1', `${TITLE}: Very high ferritin.`)];
    const failed = await new SearchReadService(reads(rows, async () => [], down)).notes(scope, 'ferritin', Promise.resolve(null), first);
    expect(failed).toMatchObject({ state: 'ok', items: [{ blockTitle: null, excerpt: `${TITLE}: Very high ferritin.` }] });
    const saved = await new SearchReadService(reads(rows, async () => [], async () => new Map([['a:t1', TITLE]]))).saved(scope, 'ferritin', Promise.resolve(null), 0, { sections: [{ slug: 'a', id: '' }], questions: [] });
    expect(saved.items[0]).toMatchObject({ kind: 'note', blockTitle: { text: TITLE }, excerpt: 'Very high ferritin.' });
  });

  it('the body: after "title: " whatever white space the cutting rejoined; nothing when the passage is only the title (review L1)', () => {
    expect(bodyOf('Do not trust ESR.  Check CRP: Sentence one. Sentence two.', 'Do not trust ESR.\nCheck CRP')).toBe('Sentence one. Sentence two.');
    // A long first sentence of the body pushed everything after the title's own full stop into the next passage.
    expect(bodyOf('Do not trust ESR.', 'Do not trust ESR. Check CRP')).toBe('');
    // A callout with a title and no body.
    expect(bodyOf('Only a title', 'Only a title')).toBe('');
    // A later passage, and a block with no title, are shown as they are.
    expect(bodyOf('and so the chart alone\nis never enough.', 'Only a title')).toBe('and so the chart alone\nis never enough.');
    expect(bodyOf('Plain: text', null)).toBe('Plain: text');
    // A title that holds ": " itself.
    expect(bodyOf('Where people go wrong: the FENa: it lies on diuretics.', 'Where people go wrong: the FENa')).toBe('it lies on diuretics.');
  });
});
