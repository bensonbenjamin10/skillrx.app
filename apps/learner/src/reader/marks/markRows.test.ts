import type { Block, Highlight } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { sectionsOf } from '../model';
import { bodyLine, countLine, doorLabel, firstWords, markRows, LIT_FADE, LIT_MS, nudge, partText, spokenRow, tabName } from './markRows';

const t = (text: string) => [{ text }];
const BLOCKS = [
  { id: 'b-intro', type: 'text', content: t('Fever that outlasts three weeks needs a plan.') },
  { id: 'h-causes', type: 'heading', level: 1, text: '2 · The four causes' },
  { id: 'b-rash', type: 'text', content: [{ text: 'The ' }, { text: 'evanescent salmon-pink rash', bold: true }, { text: ' comes with the fever and fades as it falls.' }] },
  {
    id: 'b-table',
    type: 'table',
    caption: 'Common causes of classic FUO, with the clue that points to each',
    columns: ['Group', 'Causes'],
    rows: [
      { id: 'r1', cells: [t('Infective'), t('TB, endocarditis, abscess')] },
      { id: 'r2', cells: [t('Inflammatory'), t('Adult-onset Still’s disease, giant cell arteritis')] },
    ],
  },
  { id: 'b-list', type: 'list', style: 'bullet', items: [{ id: 'i1', text: t('Neutropenic fever, or a patient in septic shock: broad-spectrum antibiotics after cultures') }, { id: 'i2', text: t('Suspected miliary TB') }] },
  { id: 'h-blind', type: 'heading', level: 1, text: '3 · When to treat blind' },
  { id: 'b-trap', type: 'trap', title: 'Still’s is a diagnosis of exclusion', content: t('Very high ferritin is not unique to Still’s.') },
  { id: 'b-xray', type: 'labelled-image', alt: 'Chest X-ray, frontal', title: 'Chest X-ray · frontal', labels: [{ id: 'l1', text: 'Consolidation, right upper lobe' }, { id: 'l2', text: 'Horizontal fissure: the sharp lower border' }] },
] as unknown as Block[];
const SECTIONS = sectionsOf(BLOCKS);

let seq = 0;
const hl = (anchor: Highlight['anchor'], over: Partial<Highlight> = {}): Highlight => ({ id: `h${++seq}`, anchor, origin: 'rx', askId: null, label: 'Rx’s line', version: 3, fits: true, at: '2026-12-13T10:00:00.000Z', ...over });
const rows = (...h: Highlight[]) => markRows(h, BLOCKS, SECTIONS);
const one = (h: Highlight) => rows(h)[0]!;

describe('My marks: what each row shows (boards PenMarks and KeepLook, rule 10)', () => {
  it('words are cut from the note on screen and shown without Rx’s line: the words say it', () => {
    const r = one(hl({ block: 'b-rash', range: [4, 31] }));
    expect(r.body).toEqual({ kind: 'words', text: 'evanescent salmon-pink rash' });
    expect(r.heading).toBe('Kept from Rx · The four causes');
    expect(r.rxLine).toBeNull();
    expect(r.opens).toEqual({ block: 'b-rash', range: [4, 31] });
  });

  it('the doctor’s own highlighter reads "Highlight"', () => {
    expect(one(hl({ block: 'b-trap', range: [0, 18] }, { origin: 'doctor', label: null })).heading).toBe('Highlight · When to treat blind');
  });

  it('a whole paragraph, a list item and a table cell are words too', () => {
    expect(one(hl({ block: 'b-intro' })).body).toEqual({ kind: 'words', text: 'Fever that outlasts three weeks needs a plan.' });
    expect(one(hl({ block: 'b-list', part: 'i2' })).body).toEqual({ kind: 'words', text: 'Suspected miliary TB' });
    expect(one(hl({ block: 'b-table', part: 'r1', cell: 1 })).body).toEqual({ kind: 'words', text: 'TB, endocarditis, abscess' });
    expect(one(hl({ block: 'b-table', part: 'r1', cell: 1, range: [0, 2] })).body).toEqual({ kind: 'words', text: 'TB' });
  });

  it('a whole thing is named by what it is, with Rx’s line under it', () => {
    const named = (a: Highlight['anchor']) => bodyLine(one(hl(a)).body);
    expect(named({ block: 'b-table' })).toBe('Table · Common causes of classic FUO, with the clue that points to each');
    expect(named({ block: 'b-table', part: 'r2' })).toBe('Row · Inflammatory');
    expect(named({ block: 'b-list' })).toBe('List · Neutropenic fever, or a patient in septic shock…');
    expect(named({ block: 'b-xray' })).toBe('Picture · Chest X-ray · frontal');
    expect(named({ block: 'b-xray', part: 'l2' })).toBe('Label 2 · Horizontal fissure: the sharp lower border');
    expect(named({ block: 'b-trap' })).toBe('Trap · Still’s is a diagnosis of exclusion');
    expect(one(hl({ block: 'b-table', part: 'r2' }, { label: ' The inflammatory group ' })).rxLine).toBe('The inflammatory group');
    expect(one(hl({ block: 'b-table' }, { origin: 'doctor' })).rxLine).toBeNull();
  });

  it('a mark before the first section has no section in its heading', () => {
    expect(one(hl({ block: 'b-intro' })).heading).toBe('Kept from Rx');
  });
});

describe('My marks: a highlight the note no longer has (rule 12)', () => {
  it('the place is there but the words changed: not shown, the place still opens, Rx’s line stays', () => {
    const r = one(hl({ block: 'b-rash', range: [4, 31] }, { fits: false }));
    expect(bodyLine(r.body)).toBe('Not shown. The note has changed here.');
    expect(r.heading).toBe('Kept from Rx · The four causes');
    expect(r.rxLine).toBe('Rx’s line');
    expect(r.opens).toEqual({ block: 'b-rash' });
  });

  it('a range the words on screen no longer reach is not cut short', () => {
    expect(one(hl({ block: 'b-intro', range: [40, 400] })).body).toEqual({ kind: 'changed' });
  });

  it('the block or the row is gone: the heading says so and the row opens nothing', () => {
    for (const a of [{ block: 'b-gone' }, { block: 'b-table', part: 'r9' }]) {
      const r = one(hl(a, { fits: false, origin: 'doctor', label: null }));
      expect(bodyLine(r.body)).toBe('Not shown. This part was removed from the note.');
      expect(r.heading).toBe('Highlight · no longer in the note');
      expect(r.opens).toBeNull();
    }
  });
});

describe('My marks: the list is in the note’s order', () => {
  it('by block, then the whole thing before its parts, then row, cell and place in the line; a part the note lost goes last', () => {
    const made = [
      hl({ block: 'b-gone' }, { fits: false }),
      hl({ block: 'b-trap' }),
      hl({ block: 'b-table', part: 'r2', cell: 1 }),
      hl({ block: 'b-table', part: 'r2' }),
      hl({ block: 'b-rash', range: [40, 50] }),
      hl({ block: 'b-table' }),
      hl({ block: 'b-rash', range: [4, 31] }),
      hl({ block: 'b-table', part: 'r1', cell: 0 }),
    ];
    expect(rows(...made).map((r) => r.key)).toEqual(['b-rash|||4-31', 'b-rash|||40-50', 'b-table|||', 'b-table|r1|0|', 'b-table|r2||', 'b-table|r2|1|', 'b-trap|||', 'b-gone|||']);
  });
});

describe('My marks: its words', () => {
  it('counts, the door and the tab’s name', () => {
    expect(countLine(1)).toBe('1 mark');
    expect(countLine(5)).toBe('5 marks, in reading order');
    expect(doorLabel(0)).toBe('My marks');
    expect(doorLabel(5)).toBe('My marks (5)');
    expect(tabName(one(hl({ block: 'b-table', part: 'r2' })), true)).toBe('Kept from Rx: Row, Inflammatory. Opens in My marks');
    expect(tabName(undefined, false)).toBe('Your highlight. Opens in My marks');
  });

  it('a row is read out with its heading, its line and Rx’s line', () => {
    expect(spokenRow(one(hl({ block: 'b-table', part: 'r2' }, { label: 'The inflammatory group' })))).toBe('Kept from Rx · The four causes. Row · Inflammatory. Rx: The inflammatory group');
  });

  it('a name is cut at a word’s end', () => {
    expect(firstWords('Short')).toBe('Short');
    expect(firstWords('a'.repeat(80))).toBe(`${'a'.repeat(60)}…`);
  });

  it('the text a range counts in is the part’s own stored text', () => {
    expect(partText(BLOCKS[2]!, { block: 'b-rash' })).toBe('The evanescent salmon-pink rash comes with the fever and fades as it falls.');
    expect(partText(BLOCKS[3]!, { block: 'b-table', part: 'r2' })).toBeNull();
    expect(partText(BLOCKS[7]!, { block: 'b-xray', part: 'l1' })).toBeNull();
  });
});

describe('My marks: a part the doctor’s depth does not show', () => {
  it('is said as not in their note, not as removed, and opens nothing', () => {
    const every = [...BLOCKS, { id: 'b-deep', type: 'text', content: t('For residents only.'), segments: ['resident'] }] as unknown as Block[];
    const [row] = markRows([hl({ block: 'b-deep', range: [0, 3] }, { fits: false })], BLOCKS, SECTIONS, every);
    expect(row!.heading).toBe('Kept from Rx · not in your note');
    expect(bodyLine(row!.body)).toBe('Not shown. This part is not in the note for where you stand.');
    expect(row!.opens).toBeNull();
    const [gone] = markRows([hl({ block: 'b-gone' }, { fits: false })], BLOCKS, SECTIONS, every);
    expect(bodyLine(gone!.body)).toBe('Not shown. This part was removed from the note.');
  });
});

describe('My marks: the list moves only for a row that is not wholly in view', () => {
  const view = { y: 200, h: 600 };
  it('stays where it is for a row in view, clear of where a toast stands', () => {
    expect(nudge({ y: 260, h: 90 }, view)).toBeNull();
    expect(nudge({ y: 200, h: 528 }, view)).toBeNull();
  });
  it('comes up to a row above, 12 clear of the edge', () => {
    expect(nudge({ y: 150, h: 90 }, view)).toBe(138);
    expect(nudge({ y: 4, h: 90 }, { y: 50, h: 600 })).toBe(0);
  });
  it('comes down just far enough for a row below, or under where a toast stands', () => {
    // The row's foot is 12 above the toast's room: 700 + 90 + 12 - (600 - 72).
    expect(nudge({ y: 700, h: 90 }, view)).toBe(274);
    expect(nudge({ y: 690, h: 90 }, view)).toBe(264);
  });
  it('shows the top of a row taller than the room', () => {
    expect(nudge({ y: 900, h: 700 }, view)).toBe(888);
  });
  it('does nothing before the list is measured', () => {
    expect(nudge({ y: 900, h: 90 }, { y: 0, h: 0 })).toBeNull();
  });
});

describe('a lit row (design pass T1)', () => {
  it('holds long enough to be found, then fades back within a few seconds', () => {
    expect(LIT_FADE.holdMs).toBeGreaterThanOrEqual(800);
    expect(LIT_FADE.holdMs + LIT_FADE.fadeMs).toBeLessThanOrEqual(4000);
  });
  it('is cleared only after its fade has run, so the light never snaps off (review L2)', () => {
    expect(LIT_MS).toBeGreaterThanOrEqual(LIT_FADE.holdMs + LIT_FADE.fadeMs);
  });
});
