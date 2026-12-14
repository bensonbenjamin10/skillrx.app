import { readFileSync } from 'node:fs';
import { type Block, type TopicDocument, TopicDocumentShapeV1, upgradeStored } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { inkBlocks, inkPrintOf } from './place-read.service';

const v2 = JSON.parse(readFileSync(new URL('../../../../test/fixtures/sample-topic.json', import.meta.url), 'utf8')) as TopicDocument;
// The test fixture exactly as v1 stored it, read the way the reader reads it.
const v1 = upgradeStored(TopicDocumentShapeV1.parse(JSON.parse(readFileSync(new URL('../../../../../../packages/contracts/src/fixtures/topic-v1.json', import.meta.url), 'utf8')))) as TopicDocument;
const prints = (d: TopicDocument) => Object.fromEntries([...inkBlocks(d).values()].map((b) => [b.id, b.print]));
const noQuestions = { questions: [] } as Pick<TopicDocument, 'questions'>;
const b = (x: unknown) => x as Block;
const print = (x: unknown) => inkPrintOf(b(x), noQuestions);

const asset = { sha256: 'a'.repeat(64), width: 800, height: 600, url: 'https://x/a.png' };
const image = { type: 'image', id: 'b-img', asset, alt: 'A heart', source: { credit: 'c', licence: 'CC BY' }, caption: [{ text: 'The heart' }] };
const labelled = { type: 'labelled-image', id: 'b-li', asset, alt: 'a', labels: [{ id: 'l1', x: 0.2, y: 0.3, text: 'Aorta' }] };
const video = { type: 'video', id: 'b-v', title: 'TEE', video: { id: 'v1', sha256: 'b'.repeat(64) }, durationSec: 372, chapters: [] };
const text = { type: 'text', id: 'b-t', content: [{ text: 'Fever ' }, { text: 'of unknown', bold: true }, { text: ' origin' }] };
const heading = { type: 'heading', id: 'h', level: 1, text: 'What it is' };

describe('the ink print of a block (b1)', () => {
  // Pinned: a change to the projection or the hash must be a new scheme (b2) read beside b1, never a silent change:
  // every print stored with a stroke would stop matching at one deploy and all her ink would show dimmed.
  it('is pinned on the v2 sample note', () => {
    expect(prints(v2)).toEqual({
      'h-what': 'b1:2b4e1f6170939f61d89a14b4518512f9',
      'b-definition': 'b1:0118f7c4a81f96dae0ac298f83d36752',
      'b-kinds': 'b1:ca995db2cdf76cb411fa593de1288baf',
      'q-definition-check': 'b1:c3267f58804704c6bc4e7f0afb477ff1',
      'b-pearl': 'b1:4d3d3bc401a204e26c30cb38b56881b3',
      'b-trap': 'b1:9166d866d1dec911ecca34ec76f05907',
      'b-india': 'b1:252c29715900d13d30a43aca87c2e2b6',
      'b-cycle': 'b1:add0c39b4f9675f1aa8709e284cd6536',
      'b-steps': 'b1:516dcd535cadc4ccec9a8be290aca265',
      'b-mnemonic': 'b1:f28ef27a82ca77fa3ba54462b382d549',
      'b-case': 'b1:baa5d3402e769c5968bace31eb147aba',
      'b-summary': 'b1:e66981fd46842f94686dbe046725b850',
      'b-algorithm': 'b1:1758dc4de60188f817c4ac3b92e3e95f',
    });
  });
  it('is pinned on a note stored as v1 (read upgraded, as the reader shows it)', () => {
    expect(prints(v1)).toEqual({
      'h-what': 'b1:2b4e1f6170939f61d89a14b4518512f9',
      'b-definition': 'b1:0118f7c4a81f96dae0ac298f83d36752',
      'b-kinds': 'b1:98893a709dd69034710816dbdf835811',
      'q-definition-check': 'b1:511a332d86298ff1df36841d285bb9ef',
      'b-pearl': 'b1:6e3f0071cb0022436e85bc46d829e7ea',
      'b-trap': 'b1:bf0fa3fd2d16055cb2577dd15e6bd4c5',
      'b-india': 'b1:9110a5f12c4dd08ef4cdf1907301ee45',
      'b-figure': 'b1:7a5e0479f58bf2586609fa0132e5fa76',
      'b-steps': 'b1:c5cb94fb7d595b8e890f00e8f70ea204',
      'b-mnemonic': 'b1:1c58f4f4cc2641689c7de2cb2084e4f2',
      'b-case': 'b1:a54f792da3eb1439ad870d6d1a4db886',
      'b-summary': 'b1:2ccaebdda64681e9876dcf5b64e6c10e',
      'b-algorithm': 'b1:1758dc4de60188f817c4ac3b92e3e95f',
    });
  });
  it('is pinned on pictures and a video', () => {
    expect([print(image), print(labelled), print(video), print(text), print(heading)]).toEqual([
      'b1:8f168198a428fc6f172d8bcee1d25eaa',
      'b1:b645921da6f9e5f89dfa3a87e2941425',
      'b1:0dbde0de28a195cb4eb9491837b66ebc',
      'b1:911ec9dbc6b0bbb904c48c00be6d0fba',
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
    expect(print({ ...video, title: 'Another', chapters: [{ id: 'c1', title: 'x', startSec: 0 }] })).toBe(print(video));
  });
  it('moves when the drawn words, their weight, a level, a picture file or a label place change', () => {
    const t = print(text);
    expect(print({ ...text, content: [{ text: 'Fever ' }, { text: 'of unknown' }, { text: ' origin' }] })).not.toBe(t);
    expect(print({ ...text, content: [{ text: 'Fever ' }, { text: 'of unknown', bold: true }, { text: ' origin.' }] })).not.toBe(t);
    expect(print({ ...heading, level: 2 })).not.toBe(print(heading));
    expect(print({ ...image, asset: { ...asset, sha256: 'c'.repeat(64) } })).not.toBe(print(image));
    expect(print({ ...image, asset: { ...asset, width: 801 } })).not.toBe(print(image));
    expect(print({ ...labelled, labels: [{ id: 'l1', x: 0.25, y: 0.3, text: 'Aorta' }] })).not.toBe(print(labelled));
    expect(print({ ...video, video: { id: 'v2', sha256: 'b'.repeat(64) } })).not.toBe(print(video));
  });
  it('a question block is printed from the question it shows', () => {
    const q = v2.blocks.find((x) => x.type === 'question')!;
    const changed = { ...v2, questions: v2.questions.map((x, i) => (i === 0 ? { ...x, stem: [{ text: 'Another stem' }] } : x)) } as TopicDocument;
    expect(inkPrintOf(q, v2)).not.toBe(inkPrintOf(q, changed));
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
