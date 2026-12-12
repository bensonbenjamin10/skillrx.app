import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { mediaSlots, needsPermission, ReadBlock, ReadSpan, TopicDocument, TopicDocumentShapeV1, TopicRead, upgradeStored, upgradeV1, UpgradeRefused, type TopicDocumentInput } from './index';

/** A minimal valid v2 document (fictional, not medical content) that media blocks are added to. */
const doc = (edit: (d: TopicDocumentInput) => void = () => undefined): unknown => {
  const d: TopicDocumentInput = {
    schemaVersion: 2,
    topic: { slug: 't', title: 'T', book: 'b', chapter: 1, order: 0, highYield: false, segments: [{ segment: 'pg', minutes: 5 }] },
    source: { pages: { from: 1, to: 2 } },
    drafting: { model: 'editor', draftedAt: '2026-12-10T00:00:00Z' },
    blocks: [
      { type: 'text', id: 'b1', content: 'One.' },
      { type: 'table', id: 'tb', columns: ['a', 'b'], rows: [{ id: 'r1', cells: ['1', '2'] }, { id: 'r2', cells: ['3', '4'] }] },
    ],
    cards: [],
  };
  edit(d);
  return d;
};
const paths = (d: unknown) => {
  const r = TopicDocument.safeParse(d);
  return r.success ? [] : r.error.issues.map((i) => i.path.join('.'));
};

const own = { origin: 'own', title: 'Our recording', licence: 'own', credit: 'SkillRx', retrievedAt: '2026-12-12' } as const;
const image = { type: 'image', id: 'im', kind: 'photo', asset: { sha256: 'a'.repeat(64), width: 1600, height: 1200 }, alt: 'A photo', source: own } as const;
const video = {
  type: 'video',
  id: 'vd',
  title: 'A video',
  video: { id: 'vid-1', sha256: 'b'.repeat(64) },
  durationSec: 120,
  chapters: [{ id: 'c1', from: 0, to: 40, title: 'One' }, { id: 'c2', from: 40, to: 120, title: 'Two' }],
  source: own,
} as const;
const push = (b: unknown) => doc((d) => d.blocks.push(b as never));

describe('media blocks (ADR-0008)', () => {
  it('accepts every media block and the draft-only slot', () => {
    const labelled = { ...image, type: 'labelled-image', id: 'li', labels: [{ id: 'l1', x: 0.2, y: 0.5, text: 'Vegetation' }] };
    const lesson = { type: 'active-lesson', id: 'al', title: 'A lesson', lesson: { id: 'les-1', sha256: 'c'.repeat(64) }, minutes: 6, fallback: 'In words.', source: own };
    const slot = { type: 'media-slot', id: 'ms', wants: 'video', brief: 'A murmur, 30 s', teaches: 'what a regurgitant murmur sounds like' };
    const d = doc((x) => x.blocks.push(image as never, labelled as never, video as never, lesson as never, slot as never));
    expect(paths(d)).toEqual([]);
    const parsed = TopicDocument.parse(d);
    expect(parsed.blocks[3]).toMatchObject({ zoom: true, labels: [{ card: true }], selfTest: true });
    expect(mediaSlots(parsed)).toEqual(['ms']);
  });

  it('licences: an agreement names it, YouTube only as youtube-embed on a video, a redraw names its original', () => {
    expect(paths(push({ ...image, source: { ...own, licence: 'agreement' } }))).toEqual(['blocks.2.source.agreement']);
    expect(paths(push({ ...image, source: { ...own, licence: 'agreement', agreement: 'LIC-2026-01' } }))).toEqual([]);
    expect(paths(push({ ...image, source: { ...own, licence: 'cc-by-nc-4.0' } }))).toEqual([]);
    expect(paths(push({ ...image, source: { ...own, origin: 'redrawn', redrawnFrom: 'Fig. 1', licence: 'cc-by-nd-4.0' } }))).toEqual(['blocks.2.source.licence']);
    expect(paths(push({ ...image, source: { ...own, licence: 'cc-by-nc-2.0' } }))).toEqual(['blocks.2.source.licence']);
    expect(paths(push({ ...video, source: { ...own, origin: 'youtube' } }))).toEqual(['blocks.2.source.licence']);
    expect(paths(push({ ...video, source: { ...own, origin: 'youtube', licence: 'youtube-embed' } }))).toEqual([]);
    expect(paths(push({ ...image, source: { ...own, origin: 'youtube', licence: 'youtube-embed' } }))).toEqual(['blocks.2.source.licence']);
    expect(paths(push({ ...image, source: { ...own, origin: 'redrawn' } }))).toEqual(['blocks.2.source.redrawnFrom']);
  });

  it('a generated picture is our own and its credit says it is simulated', () => {
    expect(paths(push({ ...image, source: { ...own, origin: 'generated', credit: 'Simulated teaching image, SkillRx' } }))).toEqual([]);
    expect(paths(push({ ...image, source: { ...own, origin: 'generated' } }))).toEqual(['blocks.2.source.credit']);
    expect(paths(push({ ...image, source: { ...own, origin: 'generated', licence: 'cc0', credit: 'Simulated' } }))).toEqual(['blocks.2.source.licence']);
  });

  it('a diagram carries a long description; label points are shares of the picture', () => {
    expect(paths(push({ ...image, kind: 'diagram' }))).toEqual(['blocks.2.longDescription']);
    expect(paths(push({ ...image, kind: 'diagram', longDescription: 'Arrows from A to B.' }))).toEqual([]);
    expect(paths(push({ ...image, type: 'labelled-image', labels: [{ id: 'l1', x: 1.2, y: 0.5, text: 'x' }] }))).toEqual(['blocks.2.labels.0.x']);
  });

  it('chapters are ordered, at least 5 s, inside the video; part ids are unique in their block', () => {
    const ch = (chapters: unknown[]) => push({ ...video, chapters });
    expect(paths(ch([{ id: 'c1', from: 0, to: 3, title: 'x' }]))).toEqual(['blocks.2.chapters.0']);
    expect(paths(ch([{ id: 'c1', from: 0, to: 130, title: 'x' }]))).toEqual(['blocks.2.chapters.0.to']);
    expect(paths(ch([{ id: 'c1', from: 0, to: 60, title: 'x' }, { id: 'c2', from: 50, to: 90, title: 'y' }]))).toEqual(['blocks.2.chapters.1.from']);
    expect(paths(ch([{ id: 'c1', from: 0, to: 60, title: 'x' }, { id: 'c1', from: 60, to: 90, title: 'y' }]))).toEqual(['blocks.2.chapters.1.id']);
    expect(paths(doc((d) => ((d.blocks[1] as { rows: Array<{ id: string }> }).rows[1]!.id = 'r1')))).toEqual(['blocks.1.rows.1.id']);
  });

  it('span links resolve: go to a block or part, play a chapter or range of a video in the note, one link per span', () => {
    const say = (span: object) => doc((d) => ((d.blocks.push(video as never), (d.blocks[0] as { content: unknown }).content = [{ text: 'see', ...span }])));
    expect(paths(say({ go: { block: 'tb', part: 'r2' } }))).toEqual([]);
    expect(paths(say({ go: { block: 'tb', part: 'r9' } }))).toEqual(['blocks.0.content.0.go']);
    expect(paths(say({ go: { block: 'nope' } }))).toEqual(['blocks.0.content.0.go']);
    expect(paths(say({ play: { block: 'vd', chapter: 'c2' } }))).toEqual([]);
    expect(paths(say({ play: { block: 'vd', from: 10, to: 30 } }))).toEqual([]);
    expect(paths(say({ play: { block: 'vd', from: 100, to: 130 } }))).toEqual(['blocks.0.content.0.play']);
    expect(paths(say({ play: { block: 'tb' } }))).toEqual(['blocks.0.content.0.play.block']);
    expect(paths(say({ play: { block: 'vd', chapter: 'c9' } }))).toEqual(['blocks.0.content.0.play.chapter']);
    expect(paths(say({ go: { block: 'tb' }, concept: 'x' }))).toEqual(['blocks.0.content.0']);
    expect(paths(say({ play: { block: 'vd', to: 0 } }))).toEqual(['blocks.0.content.0.play']);
    const slot = { type: 'media-slot', id: 'ms', wants: 'image', brief: 'b', teaches: 't' };
    expect(paths(doc((d) => (d.blocks.push(slot as never), ((d.blocks[0] as { content: unknown }).content = [{ text: 'see', go: { block: 'ms' } }]))))).toEqual(['blocks.0.content.0.go']);
  });

  it("a card's source part is a part of its source block", () => {
    const card = (sourcePart: string) => doc((d) => d.cards!.push({ id: 'c1', front: 'f', back: 'b', sourceBlockId: 'tb', sourcePart, kind: 'auto' }));
    expect(paths(card('r1'))).toEqual([]);
    expect(paths(card('r9'))).toEqual(['cards.0.sourcePart']);
  });

  it('budgets: at most 3 videos and 40 minutes of video in a topic', () => {
    const many = doc((d) => [1, 2, 3, 4].forEach((n) => d.blocks.push({ ...video, id: `v${n}`, durationSec: 300, chapters: [] } as never)));
    expect(paths(many)).toEqual(['blocks']);
    const long = doc((d) => [1, 2].forEach((n) => d.blocks.push({ ...video, id: `v${n}`, durationSec: 1500, chapters: [] } as never)));
    expect(paths(long)).toEqual(['blocks']);
  });
});

describe('schema version 1 is read, upgraded, never authored', () => {
  const v1 = {
    schemaVersion: 1,
    topic: { slug: 't', title: 'T', book: 'b', chapter: 1, order: 0, highYield: false, segments: [{ segment: 'pg', minutes: 5 }] },
    source: { pages: { from: 1, to: 2 } },
    drafting: { model: 'editor', draftedAt: '2026-12-10T00:00:00Z' },
    blocks: [
      { type: 'table', id: 'tb', columns: ['a'], rows: [['1'], ['2']] },
      { type: 'list', id: 'ls', style: 'bullet', items: ['x', 'y'] },
      { type: 'summary', id: 'sm', points: ['p'] },
      { type: 'case', id: 'cs', presentation: 'p', steps: [{ prompt: 'a', reveal: 'b' }] },
    ],
  };

  it('a stored v1 document parses as v1 and upgrades to a valid v2 document with positional part ids', () => {
    const parsed = TopicDocumentShapeV1.parse(v1);
    const up = upgradeV1(parsed);
    expect(up.schemaVersion).toBe(2);
    expect(up.blocks[0]).toMatchObject({ rows: [{ id: 'r1', cells: [[{ text: '1' }]] }, { id: 'r2' }] });
    expect(up.blocks[1]).toMatchObject({ items: [{ id: 'i1' }, { id: 'i2' }] });
    expect(up.blocks[2]).toMatchObject({ points: [{ id: 'p1' }] });
    expect(up.blocks[3]).toMatchObject({ steps: [{ id: 's1', prompt: [{ text: 'a' }] }] });
    expect(TopicDocument.safeParse(up).success).toBe(true);
    expect(upgradeStored(up)).toBe(up);
  });

  it('a real v1 document, frozen as stored before the cut-over, still parses, upgrades and passes v2', () => {
    // fixtures/topic-v1.json is the test fixture exactly as v1 stored it (with a figure). If a v2 change breaks this,
    // a stored v1 draft could no longer be signed off: fix the change, never the fixture.
    const stored = JSON.parse(readFileSync(new URL('./fixtures/topic-v1.json', import.meta.url), 'utf8'));
    const v1 = TopicDocumentShapeV1.parse(stored);
    const withoutFigure = { ...v1, blocks: v1.blocks.filter((b) => b.type !== 'figure') };
    expect(TopicDocument.safeParse(upgradeV1(withoutFigure)).success).toBe(true);
    expect(upgradeStored(v1).blocks.find((b) => b.id === 'b-figure')?.type).toBe('text');
  });

  it('a v1 figure cannot be upgraded (none was ever stored); v1 is refused on import', () => {
    const fig = { type: 'figure', id: 'f', kind: 'image', url: 'https://upload.wikimedia.org/a.png', sha256: 'a'.repeat(64), alt: 'a', credit: 'c' };
    expect(() => upgradeV1(TopicDocumentShapeV1.parse({ ...v1, blocks: [fig] }))).toThrow(UpgradeRefused);
    expect(TopicDocument.safeParse(v1).success).toBe(false);
    // Reading never fails on one: it is shown as its words.
    const read = upgradeStored(TopicDocumentShapeV1.parse({ ...v1, blocks: [{ ...fig, caption: 'Cap.' }] }));
    expect(read.blocks[0]).toEqual({ type: 'text', id: 'f', content: [{ text: 'Cap.' }, { text: ' (Picture: a. c)' }] });
  });

  it('the reader reads an upgraded document', () => {
    const up = upgradeV1(TopicDocumentShapeV1.parse(v1));
    const wire = {
      topic: { slug: 't', title: 'T', highYield: false, segments: up.topic.segments },
      version: { number: 1, publishedAt: '2026-12-10T00:00:00.000Z' },
      trust: { book: { slug: 'b', title: 'B', edition: '1', shortLabel: 'B1' }, chapter: { number: 1, title: 'C' }, pages: { from: 1 }, guidelines: [], reviewedBy: 'R', reviewedAt: '2026-12-10T00:00:00.000Z' },
      warmup: [],
      blocks: up.blocks,
      questions: [],
      cards: [],
    };
    expect(TopicRead.safeParse(wire).success).toBe(true);
  });
});

describe('reads survive a deploy and later fields', () => {
  it('a learner build reads parts a core still serves as v1, with the same positional ids the API upgrade gives', () => {
    const table = ReadBlock.parse({ type: 'table', id: 't', columns: ['a'], rows: [[[{ text: '1' }]], [[{ text: '2' }]]] });
    expect(table).toMatchObject({ rows: [{ id: 'r1', cells: [[{ text: '1' }]] }, { id: 'r2' }] });
    expect(ReadBlock.parse({ type: 'list', id: 'l', style: 'bullet', items: [[{ text: 'x' }]] })).toMatchObject({ items: [{ id: 'i1', text: [{ text: 'x' }] }] });
    expect(ReadBlock.parse({ type: 'summary', id: 's', points: [[{ text: 'x' }]] })).toMatchObject({ points: [{ id: 'p1' }] });
    const kase = ReadBlock.parse({ type: 'case', id: 'c', presentation: [{ text: 'p' }], steps: [{ prompt: [{ text: 'a' }], reveal: [{ text: 'b' }] }] });
    expect(kase).toMatchObject({ steps: [{ id: 's1' }] });
    // v2 parts pass through untouched.
    expect(ReadBlock.parse({ type: 'list', id: 'l', style: 'bullet', items: [{ id: 'i-x', text: [{ text: 'x' }] }] })).toMatchObject({ items: [{ id: 'i-x' }] });
  });

  it('a key added later to a link or a media source is dropped by a reader, never refused', () => {
    expect(ReadSpan.parse({ text: 'x', go: { block: 'b', futureKey: 1 } })).toEqual({ text: 'x', go: { block: 'b' } });
    const v = ReadBlock.parse({ ...video, video: { ...video.video, futureKey: 1 }, source: { ...own, futureKey: 1 } });
    expect(JSON.stringify(v)).not.toContain('futureKey');
  });
});

describe('licences that need permission', () => {
  it('marks non-commercial and no-derivatives licences, and only those', () => {
    expect(['cc-by-nc-4.0', 'cc-by-nc-sa-3.0', 'cc-by-nd-4.0', 'cc-by-nc-nd-4.0'].every(needsPermission)).toBe(true);
    expect(['cc-by-4.0', 'cc-by-sa-4.0', 'cc0', 'public-domain', 'own', 'agreement'].some(needsPermission)).toBe(false);
  });
});
