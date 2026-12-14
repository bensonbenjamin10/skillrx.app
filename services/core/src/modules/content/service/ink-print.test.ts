import { readFileSync } from 'node:fs';
import { Block as BlockSchema, type Block, TopicDocument, TopicDocumentShapeV1, upgradeStored } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { INK_DRAWN, INK_NOT_DRAWN } from '../domain/ink-print';
import { inkBlocks, inkPrintOf } from './place-read.service';

// As stored: the authoring schema's output (words as spans, defaults filled), never the raw file.
const v2 = TopicDocument.parse(JSON.parse(readFileSync(new URL('../../../../test/fixtures/sample-topic.json', import.meta.url), 'utf8')));
// The test fixture exactly as v1 stored it, read the way the reader reads it.
const v1 = upgradeStored(TopicDocumentShapeV1.parse(JSON.parse(readFileSync(new URL('../../../../../../packages/contracts/src/fixtures/topic-v1.json', import.meta.url), 'utf8')))) as TopicDocument;
const prints = (d: TopicDocument) => Object.fromEntries([...inkBlocks(d).values()].map((b) => [b.id, b.print]));
const noQuestions = { questions: [] } as Pick<TopicDocument, 'questions'>;
const b = (x: unknown) => x as Block;
const print = (x: unknown) => inkPrintOf(b(x), noQuestions);

const asset = { sha256: 'a'.repeat(64), width: 800, height: 600, url: 'https://x/a.png' };
const image = { type: 'image', id: 'b-img', asset, alt: 'A heart', source: { credit: 'c', licence: 'CC BY' }, caption: [{ text: 'The heart' }] };
const labelled = { type: 'labelled-image', id: 'b-li', asset, alt: 'a', labels: [{ id: 'l1', x: 0.2, y: 0.3, text: 'Aorta' }] };
const source = { origin: 'own', title: 'TEE', licence: 'own', credit: 'SkillRx' };
const video = { type: 'video', id: 'b-v', title: 'TEE', video: { id: 'v1', sha256: 'b'.repeat(64) }, durationSec: 372, chapters: [{ id: 'c1', title: 'The vegetation', from: 0, to: 40 }], source, audioStandsAlone: false };
const text = { type: 'text', id: 'b-t', content: [{ text: 'Fever ' }, { text: 'of unknown', bold: true }, { text: ' origin' }] };
const heading = { type: 'heading', id: 'h', level: 1, text: 'What it is' };

describe('the ink print of a block (b1)', () => {
  // Pinned: a change to the projection or the hash must be a new scheme (b2) read beside b1, never a silent change:
  // every print stored with a stroke would stop matching at one deploy and all her ink would show dimmed.
  it('is pinned on the v2 sample note', () => {
    expect(prints(v2)).toEqual({
      'h-what': 'b1:6e64455b3c6dff8891aa2391e40884b7',
      'b-definition': 'b1:3227e89dffe3893b80960b72dfde797c',
      'b-kinds': 'b1:1fd8f218236a5f5680879c6bdb66cafd',
      'q-definition-check': 'b1:46fa6a7bb330afdd1fcddd2f9d519633',
      'b-pearl': 'b1:295c680361352e50eec8eeae5c274091',
      'b-trap': 'b1:4fb772854073ae94b8cca96536e7ad37',
      'b-india': 'b1:887728da7a1c1d8c7fcafbc4f4e19484',
      'b-cycle': 'b1:988737e2870332c0f5d0c18b05921581',
      'b-steps': 'b1:422e0dce5f6526f10b1cc69f12e0a26a',
      'b-mnemonic': 'b1:d1a1532046f35f497d8223e74caf27c3',
      'b-case': 'b1:9f3035e723bdd2b632e9fca863a1d45b',
      'b-summary': 'b1:bc4e9aff5e3a7562c21ef9d6533f1cbc',
      'b-algorithm': 'b1:1758dc4de60188f817c4ac3b92e3e95f',
    });
  });
  it('is pinned on a note stored as v1 (read upgraded, as the reader shows it): its blocks print as the same blocks in v2', () => {
    expect(prints(v1)).toEqual({
      'h-what': 'b1:6e64455b3c6dff8891aa2391e40884b7',
      'b-definition': 'b1:3227e89dffe3893b80960b72dfde797c',
      'b-kinds': 'b1:1fd8f218236a5f5680879c6bdb66cafd',
      'q-definition-check': 'b1:46fa6a7bb330afdd1fcddd2f9d519633',
      'b-pearl': 'b1:295c680361352e50eec8eeae5c274091',
      'b-trap': 'b1:4fb772854073ae94b8cca96536e7ad37',
      'b-india': 'b1:887728da7a1c1d8c7fcafbc4f4e19484',
      'b-figure': 'b1:de9da5f4484be147828c36d209ef0233',
      'b-steps': 'b1:422e0dce5f6526f10b1cc69f12e0a26a',
      'b-mnemonic': 'b1:d1a1532046f35f497d8223e74caf27c3',
      'b-case': 'b1:9f3035e723bdd2b632e9fca863a1d45b',
      'b-summary': 'b1:bc4e9aff5e3a7562c21ef9d6533f1cbc',
      'b-algorithm': 'b1:1758dc4de60188f817c4ac3b92e3e95f',
    });
  });
  it('is pinned on pictures and a video', () => {
    expect([print(image), print(labelled), print(video), print(text), print(heading)]).toEqual([
      'b1:8f168198a428fc6f172d8bcee1d25eaa',
      'b1:b645921da6f9e5f89dfa3a87e2941425',
      'b1:2982114edc84d8fded7d976598c96f3d',
      'b1:f86844ca613e779c39b27d97305785f2',
      'b1:583405790f03d934c8f3445590b8a87b',
    ]);
  });

  it('does not move for what never moves the drawing', () => {
    const t = print(text);
    expect(print({ ...text, id: 'other', page: 12 })).toBe(t);
    expect(print({ ...text, segments: ['pg'], listen: 'Fever of unknown origin', card: false })).toBe(t);
    expect(print({ ...text, content: [{ text: 'Fever ' }, { text: 'of unknown', bold: true, concept: 'fuo' }, { text: ' origin', go: { topic: 'x' } }] })).toBe(t);
    expect(print({ ...image, alt: 'Another', source: { credit: 'd' }, caption: [{ text: 'Other words' }] })).toBe(print(image));
    expect(print({ ...labelled, labels: [{ id: 'l1', x: 0.2, y: 0.3, text: 'Ascending aorta' }] })).toBe(print(labelled));
    expect(print({ ...video, id: 'b-v2', audioStandsAlone: true, listen: 'A talk', source: { ...source, licence: 'agreement', agreement: 'LEGAL-1' } })).toBe(print(video));
    expect(print({ ...heading, minutes: 4 })).toBe(print(heading));
    expect(print({ ...text, content: [{ text: 'Fever ' }, { text: 'of unknown', bold: true, italic: false }, { text: ' origin' }] })).toBe(t);
    // A field the reader does not draw yet, added to the schema later, moves nothing until it is named.
    expect(print({ ...text, futureKey: 'x' })).toBe(t);
  });
  it('moves when the drawn words, their weight, a level, a picture file or a label place change', () => {
    const t = print(text);
    expect(print({ ...text, content: [{ text: 'Fever ' }, { text: 'of unknown' }, { text: ' origin' }] })).not.toBe(t);
    expect(print({ ...text, content: [{ text: 'Fever ' }, { text: 'of unknown', bold: true }, { text: ' origin.' }] })).not.toBe(t);
    expect(print({ ...heading, level: 2 })).not.toBe(print(heading));
    expect(print({ ...image, asset: { ...asset, sha256: 'c'.repeat(64) } })).not.toBe(print(image));
    expect(print({ ...image, asset: { ...asset, width: 801 } })).not.toBe(print(image));
    expect(print({ ...labelled, labels: [{ id: 'l1', x: 0.25, y: 0.3, text: 'Aorta' }] })).not.toBe(print(labelled));
    // A video's ink is px over the poster and the lines under it: its title, length, chapters and credit move it.
    for (const changed of [{ video: { id: 'v2', sha256: 'b'.repeat(64) } }, { title: 'TEE, retitled' }, { durationSec: 373 }, { chapters: [] }, { chapters: [{ id: 'c1', title: 'The valve', from: 0, to: 40 }] }, { source: { ...source, credit: 'Another' } }])
      expect(print({ ...video, ...changed }), JSON.stringify(changed)).not.toBe(print(video));
    expect(print({ ...video, chapters: undefined, id: 'x' })).toBe(print({ ...video, chapters: [] }));
  });
  it('an India box’s sources, a span’s play link (its presence, not its range) and a lesson’s words as text move the print', () => {
    const india = { type: 'india', id: 'b-i', content: [{ text: 'NFHS-5 says so.' }], sources: ['NFHS-5'] };
    expect(print({ ...india, sources: ['NFHS-5, 2021'] })).not.toBe(print(india));
    const play = { block: 'b-v', from: 10, to: 40 };
    const linked = { ...text, content: [{ text: 'Fever ' }, { text: 'of unknown', bold: true, play }, { text: ' origin' }] };
    expect(print(linked)).not.toBe(print(text));
    expect(print({ ...text, content: [{ text: 'Fever ' }, { text: 'of unknown', bold: true, play: { ...play, from: 12 } }, { text: ' origin' }] })).toBe(print(linked));
    const lesson = { type: 'active-lesson', id: 'b-l', title: 'Sort', minutes: 4, reason: 'r', intro: 'Sort one case.', steps: [], fallback: [{ text: 'In words.' }] };
    expect(print({ ...lesson, fallback: [{ text: 'In other words.' }] })).not.toBe(print(lesson));
    expect(print({ ...lesson, reason: 'another', steps: [{ kind: 'reveal' }] })).toBe(print(lesson));
  });
  it('a question block is printed from the question it shows', () => {
    const q = v2.blocks.find((x) => x.type === 'question')!;
    const changed = { ...v2, questions: v2.questions.map((x, i) => (i === 0 ? { ...x, stem: [{ text: 'Another stem' }] } : x)) } as TopicDocument;
    expect(inkPrintOf(q, v2)).not.toBe(inkPrintOf(q, changed));
  });
  it('a case step that asks a question is printed with that question’s words (they are drawn inside the case)', () => {
    const qid = v2.questions[0]!.id;
    const kase = b({ type: 'case', id: 'b-c', presentation: [{ text: 'A man with fever.' }], steps: [{ id: 's1', prompt: [{ text: 'What next?' }], questionId: qid, reveal: [] }] });
    const changed = { ...v2, questions: v2.questions.map((x, i) => (i === 0 ? { ...x, options: x.options.map((o, k) => (k === 0 ? { ...o, text: [{ text: 'Other' }] } : o)) } : x)) } as TopicDocument;
    expect(inkPrintOf(kase, v2)).not.toBe(inkPrintOf(kase, changed));
  });
});

/** Every key of every block schema, walked through zod (the authoring schema stored notes were parsed with). */
type Def = { type: string; shape?: Record<string, Zod>; options?: Zod[]; element?: Zod; in?: Zod; out?: Zod; getter?: () => Zod; valueType?: Zod; items?: Zod[]; innerType?: Zod };
type Zod = { _zod?: { def: Def } };
function schemaKeys(): { keys: Set<string>; defaulted: Set<string> } {
  const keys = new Set<string>();
  const defaulted = new Set<string>();
  const seen = new Set<unknown>();
  const walk = (s: Zod | undefined): void => {
    const d = s?._zod?.def;
    if (!d || seen.has(s)) return;
    seen.add(s);
    if (d.type === 'object') {
      for (const [k, v] of Object.entries(d.shape ?? {})) {
        keys.add(k);
        const t = v._zod?.def;
        if (t?.type === 'default' || (t?.type === 'optional' && t.innerType?._zod?.def.type === 'default')) defaulted.add(k);
        walk(v);
      }
      return;
    }
    const next = [...(d.options ?? []), ...(d.items ?? []), d.element, d.in, d.out, d.valueType, d.innerType, d.getter?.()];
    for (const n of next) walk(n);
  };
  walk(BlockSchema as unknown as Zod);
  return { keys, defaulted };
}

describe('what the print reads', () => {
  const { keys, defaulted } = schemaKeys();
  it('names every key of every block, span and part as drawn or not drawn (a new field must be decided, and b2 if drawn)', () => {
    expect(keys.size).toBeGreaterThan(60);
    for (const k of ['bold', 'questionId', 'chapters', 'rowHeaders', 'labels', 'concept']) expect(keys).toContain(k);
    expect(defaulted).toContain('zoom');
    expect([...keys].filter((k) => !INK_DRAWN.has(k) && !INK_NOT_DRAWN.has(k))).toEqual([]);
    expect([...INK_DRAWN].filter((k) => INK_NOT_DRAWN.has(k))).toEqual([]);
  });
  it('prints no key that has a default (a default added later would move every print at the next publish)', () => {
    expect([...defaulted].filter((k) => INK_DRAWN.has(k))).toEqual([]);
  });
});

describe('the blocks ink belongs to', () => {
  it('names each block with its section and the block before it', () => {
    const doc = { ...v2, blocks: [b(text), b(heading), b(image), b({ ...heading, id: 'h2', level: 2 }), b(video)] } as TopicDocument;
    const all = [...inkBlocks(doc).values()].map(({ id, section, after, type }) => ({ id, section, after, type }));
    expect(all).toEqual([
      { id: 'b-t', section: '', after: null, type: 'text' },
      { id: 'h', section: 'h', after: 'b-t', type: 'heading' },
      { id: 'b-img', section: 'h', after: 'h', type: 'image' },
      { id: 'h2', section: 'h', after: 'b-img', type: 'heading' },
      { id: 'b-v', section: 'h', after: 'h2', type: 'video' },
    ]);
  });
});
