import { Block, BLOCK_TYPES, type BlockInput, type ListenItem } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { selectedLine } from './grounding-places';
import { type BlockContext, blockItems, LISTEN_REVEAL_CUE, LISTEN_TABLE_ROWS_MAX, spokenLength } from './listen-blocks';
import { LISTEN_LEXICON } from './listen-lexicon';

const sha = (c: string) => c.repeat(64);
const source = { origin: 'own', title: 'Ours', licence: 'own', credit: 'SkillRx', retrievedAt: '2026-12-01' } as const;
const asset = { sha256: sha('a'), width: 800, height: 600 };
const hosts: Record<string, string> = { [sha('1')]: 'cloudflare-stream', [sha('2')]: 'youtube', [sha('3')]: 'vimeo' };
const ctx: BlockContext = {
  lex: LISTEN_LEXICON,
  sectionNumber: 3,
  options: new Map([['q-one', [{ key: 'A' }, { key: 'B' }, { key: 'C' }]]]),
  videoHost: (s) => hosts[s],
};

/** One example of every block type (a media slot never reaches a published note, but the builder must say nothing for it). */
const EXAMPLES: Record<(typeof BLOCK_TYPES)[number], BlockInput> = {
  heading: { type: 'heading', id: 'h-work', level: 1, text: 'Work-up' },
  text: { type: 'text', id: 'b-text', content: [{ text: 'Fever above 38.3 °C counts. ' }, { text: 'Ask Rx', bold: true }, { text: ' if unsure.' }] },
  pearl: { type: 'pearl', id: 'b-pearl', content: 'Only classic FUO allows time.' },
  trap: { type: 'trap', id: 'b-trap', title: 'A steroid trial', content: 'A response is not a diagnosis.' },
  india: { type: 'india', id: 'b-india', content: 'Rule out malaria first.', sources: ['NVBDCP 2023'] },
  table: { type: 'table', id: 'b-table', caption: 'Causes', rowHeaders: true, columns: ['Group', 'Causes', 'Clue'], rows: [{ id: 'r1', cells: ['Infection', 'TB, abscess', 'Night sweats'] }] },
  list: { type: 'list', id: 'b-list', style: 'number', items: [{ id: 'i1', text: 'Blood cultures. Three sets.' }, { id: 'i2', text: 'Chest X-ray' }] },
  mnemonic: { type: 'mnemonic', id: 'b-mn', mnemonic: 'N-E-T-G', expansion: 'Neutropenia, Endocarditis, TB, GCA.' },
  case: {
    type: 'case',
    id: 'b-case',
    title: 'A farmer with fever',
    presentation: 'A 40-year-old has fever for 4 weeks.',
    steps: [
      { id: 's1', prompt: 'What do you look for?', questionId: 'q-one', reveal: 'An eschar in the axilla.' },
      { id: 's2', prompt: 'What next?', reveal: 'Doxycycline.' },
    ],
  },
  question: { type: 'question', id: 'b-q', questionId: 'q-one' },
  summary: { type: 'summary', id: 'b-sum', points: [{ id: 'p1', text: 'Three weeks.' }, { id: 'p2', text: 'TB leads in India.' }] },
  algorithm: {
    type: 'algorithm',
    id: 'b-alg',
    title: 'What next',
    nodes: [
      { id: 'n1', text: 'Classic FUO?', branches: [{ label: 'Yes', to: 'n2' }, { label: 'No', outcome: 'Follow that pathway.' }] },
      { id: 'n2', text: 'Clue on history?', branches: [{ label: 'Yes', outcome: 'Follow it.' }] },
    ],
  },
  image: { type: 'image', id: 'b-img', kind: 'photo', asset, alt: 'Janeway lesions on a sole', source },
  'labelled-image': {
    type: 'labelled-image',
    id: 'b-lab',
    kind: 'diagram',
    asset,
    alt: 'An ECG',
    longDescription: 'Peaked T waves.',
    title: 'ECG in hyperkalaemia',
    source,
    labels: [{ id: 'l1', x: 0.1, y: 0.2, text: 'Peaked T' }, { id: 'l2', x: 0.5, y: 0.5, text: 'Wide QRS' }],
  },
  video: { type: 'video', id: 'b-vid', title: 'The murmur', video: { id: 'v-murmur', sha256: sha('1') }, durationSec: 68, source, audioStandsAlone: true, listen: 'A soft pansystolic murmur at the apex.' },
  'active-lesson': {
    type: 'active-lesson',
    id: 'b-lesson',
    title: 'Find the cause',
    minutes: 4,
    reason: 'Doing it teaches the order.',
    intro: 'Sort one real case.',
    steps: [{ kind: 'reveal', id: 'st1', prompt: 'Prerenal?', why: 'Because.', answer: 'Yes.' }],
    fallback: 'Prerenal, then intrinsic, then postrenal.',
  },
  'media-slot': { type: 'media-slot', id: 'b-slot', wants: 'video', brief: 'Thirty seconds of the cycle', teaches: 'the cycle' },
};

const items = (b: BlockInput, c: BlockContext = ctx) => blockItems(Block.parse(b), c);
const spoken = (xs: ListenItem[]) => xs.map((i) => ('spoken' in i ? i.spoken : `[${i.kind}]`));

/** Every verbatim sentence cuts back, through the reader's own anchor reader, to exactly its words; a composed one has no range. */
function anchorsHold(b: Block, xs: ListenItem[]) {
  for (const i of xs) {
    if (i.kind !== 'sentence' || !i.range) continue;
    const cut = selectedLine(b, { part: i.part ?? null, cell: i.cell ?? null, range: i.range });
    expect(cut, i.id).toEqual({ ok: true, line: i.text });
  }
}

describe('Listen: what each block says', () => {
  it('has an example for every block type, and every verbatim range is a valid anchor', () => {
    for (const t of BLOCK_TYPES) {
      const b = Block.parse(EXAMPLES[t]);
      anchorsHold(b, blockItems(b, ctx));
    }
  });

  it('headings: a section by its number in the note; a sub-heading as written', () => {
    expect(items(EXAMPLES.heading)).toEqual([{ kind: 'sentence', id: 'h-work:1', block: 'h-work', text: 'Section 3. Work-up.', spoken: 'Section 3. Work-up.' }]);
    expect(items({ type: 'heading', id: 'h-old', level: 1, text: '2 · Old style' })[0]).toMatchObject({ spoken: 'Section 3. Old style.' });
    expect(items({ type: 'heading', id: 'h-sub', level: 2, text: 'In the elderly' })).toEqual([{ kind: 'sentence', id: 'h-sub:1', block: 'h-sub', range: [0, 14], text: 'In the elderly', spoken: 'In the elderly.' }]);
  });

  it('text: sentence by sentence over the spans joined, the lexicon on the spoken words only', () => {
    expect(items(EXAMPLES.text)).toEqual([
      { kind: 'sentence', id: 'b-text:1', block: 'b-text', range: [0, 27], text: 'Fever above 38.3 °C counts.', spoken: 'Fever above 38.3 degrees Celsius counts.' },
      { kind: 'sentence', id: 'b-text:2', block: 'b-text', range: [28, 45], text: 'Ask Rx if unsure.', spoken: 'Ask Rex if unsure.' },
    ]);
  });

  it('pearl, trap and India blocks open with our line; a trap titled "Where people go wrong…" does not repeat it; sources are never read', () => {
    expect(spoken(items(EXAMPLES.pearl))).toEqual(['Pearl.', 'Only classic F U O allows time.']);
    expect(spoken(items(EXAMPLES.trap))).toEqual(['Where people go wrong.', 'A steroid trial.', 'A response is not a diagnosis.']);
    expect(spoken(items({ type: 'trap', id: 't2', title: 'Where people go wrong: the Widal', content: 'One titre.' }))).toEqual(['Where people go wrong: the Widal.', 'One titre.']);
    expect(spoken(items({ type: 'trap', id: 't3', content: 'No title.' }))).toEqual(['Where people go wrong.', 'No title.']);
    expect(spoken(items(EXAMPLES.india))).toEqual(['India versus the textbook.', 'Rule out malaria first.']);
    // Under a heading that already says it, the line is not said again (review L5).
    expect(spoken(items(EXAMPLES.india, { ...ctx, sectionTitle: 'India vs the textbook' }))).toEqual(['Rule out malaria first.']);
    expect(items(EXAMPLES.trap)[1]).not.toHaveProperty('range');
    expect(items(EXAMPLES.pearl)[0]).toEqual({ kind: 'line', id: 'b-pearl:L1', block: 'b-pearl', spoken: 'Pearl.' });
  });

  it('mnemonic: "Mnemonic: …" composed at the block, then the expansion verbatim', () => {
    const xs = items(EXAMPLES.mnemonic);
    expect(spoken(xs)).toEqual(['Mnemonic: N-E-T-G.', 'Neutropenia, Endocarditis, T B, GCA.']);
    expect(xs[0]).not.toHaveProperty('range');
    expect(xs[1]).toMatchObject({ id: 'b-mn:2', range: [0, 35] });
  });

  it('list: each item at its part, a numbered list says its numbers, ids count within each item', () => {
    const xs = items(EXAMPLES.list);
    expect(spoken(xs)).toEqual(['1. Blood cultures.', 'Three sets.', '2. Chest X-ray.']);
    expect(xs.map((i) => ('id' in i ? i.id : ''))).toEqual(['b-list#i1:1', 'b-list#i1:2', 'b-list#i2:1']);
    expect(xs[0]).toMatchObject({ part: 'i1', range: [0, 15], text: 'Blood cultures.' });
    expect(spoken(items({ type: 'list', id: 'b-b', style: 'bullet', items: [{ id: 'x', text: 'One' }] }))).toEqual(['One.']);
  });

  it('summary: "In short." then each point at its part', () => {
    expect(spoken(items(EXAMPLES.summary))).toEqual(['In short.', 'Three weeks.', 'T B leads in India.']);
  });

  it('table: caption, then each row composed at the row with no range (row headers name the row)', () => {
    const xs = items(EXAMPLES.table);
    expect(spoken(xs)).toEqual(['Table: Causes.', 'Infection: Causes, T B, abscess; Clue, Night sweats.']);
    expect(xs[1]).toEqual({ kind: 'sentence', id: 'b-table#r1:1', block: 'b-table', part: 'r1', text: 'Infection: Causes, TB, abscess; Clue, Night sweats.', spoken: 'Infection: Causes, T B, abscess; Clue, Night sweats.' });
    const plain = items({ type: 'table', id: 't', columns: ['Major', 'Minor'], rows: [{ id: 'r1', cells: ['Blood cultures', '—'] }] });
    expect(spoken(plain)).toEqual(['A table.', 'Major: Blood cultures.']);
  });

  it(`table: rows past ${LISTEN_TABLE_ROWS_MAX} are left to the note; a long row is split at its cells`, () => {
    const rows = Array.from({ length: 15 }, (_, i) => ({ id: `r${i + 1}`, cells: [`row ${i + 1}`] }));
    const xs = items({ type: 'table', id: 't', columns: ['Cause'], rows });
    expect(xs.filter((i) => i.kind === 'sentence')).toHaveLength(LISTEN_TABLE_ROWS_MAX);
    expect(xs.at(-1)).toEqual({ kind: 'line', id: 't:L2', block: 't', spoken: 'And 3 more rows. The table is in your note.' });
    const long = 'word '.repeat(50).trim();
    const split = items({ type: 'table', id: 'w', columns: ['A', 'B', 'C'], rows: [{ id: 'r1', cells: [long, long, long] }] });
    expect(split.filter((i) => i.kind === 'sentence' && i.part === 'r1').length).toBeGreaterThan(1);
    for (const i of split) if (i.kind === 'sentence') expect(i.spoken.length).toBeLessThanOrEqual(301);
  });

  it('case: title, presentation, each step’s prompt, its check, then its reveal; only the first prompt carries a range', () => {
    const xs = items(EXAMPLES.case);
    expect(spoken(xs)).toEqual(['A farmer with fever.', 'A 40-year-old has fever for 4 weeks.', 'What do you look for?', '[check]', 'An eschar in the axilla.', 'What next?', LISTEN_REVEAL_CUE, 'Doxycycline.']);
    expect(xs[2]).toMatchObject({ id: 'b-case#s1:1', part: 's1', range: [0, 21] });
    expect(xs[3]).toEqual({ kind: 'check', block: 'b-case', questionId: 'q-one', keys: { '1': 'A', '2': 'B', '3': 'C' } });
    expect(xs[4]).toMatchObject({ id: 'b-case#s1:2', part: 's1' });
    expect(xs[4]).not.toHaveProperty('range');
    expect(xs[5]).not.toHaveProperty('range');
  });

  it('case: a reveal is never said before the doctor’s turn (review M1): held for its check, or after a pause line', () => {
    const xs = items(EXAMPLES.case);
    // After a check: marked with the question it waits for, so the app holds it until the check is answered or skipped.
    expect(xs[4]).toMatchObject({ kind: 'sentence', text: 'An eschar in the axilla.', reveals: 'q-one' });
    expect(xs[4]).not.toHaveProperty('reveal');
    // No question: our pause line first, then the reveal, marked so the app can hold it.
    expect(xs[6]).toMatchObject({ kind: 'line', id: 'b-case:L1', spoken: 'Think about it, then listen on.' });
    expect(xs[7]).toMatchObject({ kind: 'sentence', text: 'Doxycycline.', reveal: true });
    // Prompts and the presentation are never marked.
    for (const i of xs.slice(0, 3)) expect(i).not.toHaveProperty('reveals');
    // A question the note does not have asks nothing, so its reveal is held like a step with no question.
    const lost = items({ type: 'case', id: 'b-case2', presentation: 'A fever.', steps: [{ id: 's9', prompt: 'And now?', questionId: 'q-none', reveal: 'Biopsy.' }] });
    expect(spoken(lost).slice(-2)).toEqual([LISTEN_REVEAL_CUE, 'Biopsy.']);
    expect(lost.at(-1)).toMatchObject({ reveal: true });
  });

  it('question: a check with the numbers a doctor may say for the letters on screen; an unknown question says nothing', () => {
    expect(items(EXAMPLES.question)).toEqual([{ kind: 'check', block: 'b-q', questionId: 'q-one', keys: { '1': 'A', '2': 'B', '3': 'C' } }]);
    expect(items({ type: 'question', id: 'b-q2', questionId: 'q-none' })).toEqual([]);
  });

  it('algorithm: title, the first node verbatim, each branch composed at that node, and the note for the rest', () => {
    const xs = items(EXAMPLES.algorithm);
    expect(spoken(xs)).toEqual(['What next.', 'Classic F U O?', 'If Yes: Clue on history?', 'If No: Follow that pathway.', 'The full path is in your note.']);
    expect(xs[1]).toMatchObject({ part: 'n1', range: [0, 12] });
    expect(xs[2]).toMatchObject({ part: 'n1' });
    expect(xs[2]).not.toHaveProperty('range');
    const flat = items({ type: 'algorithm', id: 'a', nodes: [{ id: 'n1', text: 'Shock?', branches: [{ label: 'Yes', outcome: 'ICU.' }, { label: 'No', outcome: 'Ward.' }] }] });
    expect(spoken(flat)).toEqual(['Shock?', 'If Yes: ICU.', 'If No: Ward.']);
  });

  it('image: its listen line, else caption, else alt; then the picture is in the note; never a credit', () => {
    expect(spoken(items(EXAMPLES.image))).toEqual(['Janeway lesions on a sole.', 'The picture is in your note.']);
    expect(spoken(items({ ...EXAMPLES.image, caption: 'Janeway lesions' } as BlockInput))[0]).toBe('Janeway lesions.');
    expect(spoken(items({ ...EXAMPLES.image, caption: 'x', listen: 'Painless red spots on the sole.' } as BlockInput))[0]).toBe('Painless red spots on the sole.');
    expect(JSON.stringify(items(EXAMPLES.image))).not.toContain('SkillRx');
  });

  it('labelled image: its title, how many labels, then each label at its part', () => {
    const xs = items(EXAMPLES['labelled-image']);
    expect(spoken(xs)).toEqual(['ECG in hyperkalaemia.', 'It has 2 labels.', 'Label 1: Peaked T.', 'Label 2: Wide QRS.']);
    expect(xs[2]).toMatchObject({ part: 'l1' });
    expect(xs[2]).not.toHaveProperty('range');
  });

  it('video: "Video, <length>.", its listen line, then a media cue playable only when its sound stands alone on Stream or Vimeo', () => {
    expect(items(EXAMPLES.video)).toEqual([
      { kind: 'line', id: 'b-vid:L1', block: 'b-vid', spoken: 'Video, 1 minute 8 seconds.' },
      { kind: 'sentence', id: 'b-vid:1', block: 'b-vid', text: 'A soft pansystolic murmur at the apex.', spoken: 'A soft pansystolic murmur at the apex.' },
      { kind: 'media', block: 'b-vid', media: 'video', durationSec: 68, playable: true },
    ]);
    const on = (sha256: string, alone: boolean) => (items({ ...EXAMPLES.video, video: { id: 'v', sha256 }, audioStandsAlone: alone } as BlockInput).at(-1) as { playable: boolean }).playable;
    expect([on(sha('3'), true), on(sha('2'), true), on(sha('9'), true), on(sha('1'), false)]).toEqual([true, false, false, false]);
  });

  it('a video part says its own length; lengths read naturally', () => {
    const part = items({ ...EXAMPLES.video, durationSec: 120, part: { from: 760, to: 880, sourceSec: 2880 }, listen: undefined } as BlockInput);
    expect(spoken(part)).toEqual(['Video, 2 minutes.', '[media]']);
    expect([spokenLength(45), spokenLength(60), spokenLength(61), spokenLength(1800)]).toEqual(['45 seconds', '1 minute', '1 minute 1 second', '30 minutes']);
  });

  it('active lesson: one line, then a lesson cue (it needs the screen); its reason is never read', () => {
    expect(items(EXAMPLES['active-lesson'])).toEqual([
      { kind: 'line', id: 'b-lesson:L1', block: 'b-lesson', spoken: "There's a short lesson here: Find the cause." },
      { kind: 'media', block: 'b-lesson', media: 'lesson', durationSec: 240, playable: false },
    ]);
  });

  it('a media slot says nothing', () => {
    expect(items(EXAMPLES['media-slot'])).toEqual([]);
  });
});
