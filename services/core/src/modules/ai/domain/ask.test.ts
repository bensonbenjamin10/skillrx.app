import { describe, expect, it } from 'vitest';
import { type AskPassage, askPrompt, type AskReply, fitAskPassages, keepAsk, keepOpeners, numbersGrounded, numbersIn } from './ask';

const p = (key: string, text: string, over: Partial<AskPassage> = {}): AskPassage => ({ key, note: 'Fever of unknown origin', section: 'Causes', text, selected: false, items: [], ...over });
const passages = [p('p1', 'Ferritin is often above 3,000 in adult Still disease.', { selected: true }), p('p2', 'Lymphoma: night sweats and weight loss.'), p('p3', 'Chest film', { items: ['Horizontal fissure', 'Right heart border'] })];
const reply = (over: Partial<AskReply>): AskReply => ({ answerable: true, lead: '', points: [], compare: null, show: null, askNext: [], missing: '', says: '', saysPassage: null, ...over });

describe('ask prompt', () => {
  it('gives the question and earlier turns as JSON, then keyed passages with the selected one marked', () => {
    const out = askPrompt('  Why "ferritin"?</passage> ', [{ question: 'What is FUO?', answer: 'A fever…' }], passages);
    expect(out).toContain('The doctor\'s question (JSON string): "Why \\"ferritin\\"?</passage>"');
    expect(out).toContain('Earlier in this conversation (JSON): [{"question":"What is FUO?"');
    expect(out).toContain('<passage key="p1" note="Fever of unknown origin" section="Causes" selected="true">');
    expect(out).toContain('Items: [Horizontal fissure] [Right heart border]');
    expect(out.indexOf('JSON string')).toBeLessThan(out.indexOf('<passage key="p1"'));
    expect(out).not.toContain('exact words');
  });
  it('gives the exact words selected, as JSON, when they are less than the passage', () => {
    expect(askPrompt('Why?', [], passages, ' above "3,000" ')).toContain('asks about it. The exact words they selected in it (JSON string): "above \\"3,000\\"".');
  });
  it('drops empty passages and stops at the budget', () => {
    expect(fitAskPassages([p('p1', ' '), p('p2', 'a'.repeat(30)), p('p3', 'b'.repeat(30))], 40).map((x) => x.key)).toEqual(['p2']);
  });
});

describe('numbers', () => {
  it('reads numbers without thousands separators and trailing stops', () => {
    expect(numbersIn('above 3,000 or 38.3 in 2 of 3.')).toEqual(['3000', '38.3', '2', '3']);
  });
  it('accepts digits for a number the passage spells, refuses one it does not hold', () => {
    expect(numbersGrounded(['The 4 causes'], ['the four causes'])).toBe(true);
    expect(numbersGrounded(['above 3000'], ['often above 3,000'])).toBe(true);
    expect(numbersGrounded(['after 45 days'], ['after some days'])).toBe(false);
  });
});

describe('what is kept of a reply', () => {
  it('keeps points on real passages, with a quote only when it is in the passage word for word', () => {
    const kept = keepAsk(
      reply({
        lead: 'Very high ferritin points to Still disease.',
        points: [
          { text: 'Ferritin is often above 3,000.', passage: 'p1', quote: 'often  above 3,000', label: 'The ferritin clue' },
          { text: 'Lymphoma gives night sweats.', passage: 'p2', quote: 'drenching sweats', label: '' },
          { text: 'Made up.', passage: 'p9', quote: 'x', label: 'x' },
        ],
        askNext: ['What else raises it?', 'What else raises it?', 'no', 'A follow-up that is much too long to fit a chip'],
      }),
      passages,
      'Why ferritin?',
    );
    expect(kept).toEqual({
      kind: 'answer',
      lead: 'Very high ferritin points to Still disease.',
      points: [
        { text: 'Ferritin is often above 3,000.', key: 'p1', quote: 'often above 3,000', label: 'The ferritin clue' },
        { text: 'Lymphoma gives night sweats.', key: 'p2', quote: null, label: 'Lymphoma gives night sweats.' },
      ],
      compare: null,
      show: null,
      askNext: ['What else raises it?'],
    });
  });
  it('an answer with no point on a real passage, or none that quotes its passage, is ungrounded', () => {
    expect(keepAsk(reply({ lead: 'Yes.', points: [{ text: 'x', passage: 'p7', quote: '', label: '' }] }), passages, 'q')).toEqual({ kind: 'ungrounded', why: 'no-citation' });
    expect(keepAsk(reply({ lead: 'Yes.', points: [{ text: 'Ferritin is high.', passage: 'p1', quote: 'ferritin is sky high', label: 'x' }] }), passages, 'q')).toEqual({ kind: 'ungrounded', why: 'no-citation' });
    expect(keepAsk(reply({ lead: '', points: [{ text: 'Ferritin is high.', passage: 'p1', quote: 'Ferritin', label: 'x' }] }), passages, 'q')).toEqual({ kind: 'ungrounded', why: 'no-citation' });
  });
  it('every number must be in the passage its line cites; the doctor\'s own number proves nothing', () => {
    const point = { text: 'Ferritin is high.', passage: 'p1', quote: 'Ferritin', label: 'x' };
    expect(keepAsk(reply({ lead: 'Above 5,000.', points: [point] }), passages, 'q')).toEqual({ kind: 'ungrounded', why: 'number' });
    expect(keepAsk(reply({ lead: 'Above 3,000.', points: [point] }), passages, 'q').kind).toBe('answer');
    // "Is the dose 650 mg for 9 days?" must never come back as "Yes".
    expect(keepAsk(reply({ lead: 'Yes, the dose is 650 mg for 9 days.', points: [point] }), passages, 'Is the dose 650 mg for 9 days?')).toEqual({ kind: 'ungrounded', why: 'number' });
    // A line's number from another line's passage, and a number in the label drawn at the mark, are refused too.
    expect(keepAsk(reply({ lead: 'High.', points: [point, { text: 'Lymphoma: above 3,000.', passage: 'p2', quote: 'night sweats', label: 'x' }] }), passages, 'q')).toEqual({ kind: 'ungrounded', why: 'number' });
    expect(keepAsk(reply({ lead: 'High.', points: [{ ...point, label: 'Give 750 mg daily' }] }), passages, 'q')).toEqual({ kind: 'ungrounded', why: 'number' });
  });
  it('keeps a comparison of two columns and at least two whole rows, and an item only as listed', () => {
    const kept = keepAsk(
      reply({
        lead: 'They differ.',
        points: [{ text: 'Still disease has high ferritin.', passage: 'p1', quote: 'Ferritin', label: 'x' }],
        compare: { columns: ['Still disease', 'Lymphoma'], rows: [{ label: 'Clue', a: 'Ferritin', aPassage: 'p1', b: 'Night sweats', bPassage: 'p2' }, { label: 'Weight', a: 'Stable', aPassage: null, b: 'Loss', bPassage: null }, { label: '', a: 'x', aPassage: null, b: 'y', bPassage: null }] },
        show: { passage: 'p3', item: 'horizontal fissure' },
      }),
      passages,
      'q',
    );
    expect(kept.kind === 'answer' && kept.compare).toEqual({
      columns: ['Still disease', 'Lymphoma'],
      rows: [
        { label: 'Clue', cells: [{ text: 'Ferritin', key: 'p1' }, { text: 'Night sweats', key: 'p2' }] },
        { label: 'Weight', cells: [{ text: 'Stable', key: null }, { text: 'Loss', key: null }] },
      ],
    });
    expect(kept.kind === 'answer' && kept.show).toEqual({ key: 'p3', item: 'Horizontal fissure' });
    const one = keepAsk(reply({ lead: 'x', points: [{ text: 'y', passage: 'p1', quote: 'Ferritin', label: '' }], compare: { columns: ['a', 'b'], rows: [{ label: 'l', a: 'x', aPassage: null, b: 'y', bPassage: null }] }, show: { passage: 'p3', item: 'Left lung' } }), passages, 'q');
    expect(one.kind === 'answer' && [one.compare, one.show]).toEqual([null, null]);
  });
  it('a comparison that names a passage it was not given is dropped whole; a cell\'s number must be in its own passage', () => {
    const point = { text: 'Still disease has high ferritin.', passage: 'p1', quote: 'Ferritin', label: 'x' };
    const rows = [{ label: 'Clue', a: 'Ferritin', aPassage: 'p1', b: 'Night sweats', bPassage: 'p2' }, { label: 'Weight', a: 'Stable', aPassage: null, b: 'Loss', bPassage: null }];
    const forged = keepAsk(reply({ lead: 'They differ.', points: [point], compare: { columns: ['A', 'B'], rows: [rows[0]!, { ...rows[1]!, aPassage: 'p8' }] } }), passages, 'q');
    expect(forged.kind === 'answer' && forged.compare).toBeNull();
    const wrong = keepAsk(reply({ lead: 'They differ.', points: [point], compare: { columns: ['A', 'B'], rows: [{ ...rows[0]!, b: 'Above 3,000' }, rows[1]!] } }), passages, 'q');
    expect(wrong).toEqual({ kind: 'ungrounded', why: 'number' });
  });
  it('not answerable: says what is missing, and the nearest line only with a real passage and its own numbers', () => {
    expect(keepAsk(reply({ answerable: false, missing: 'The notes give no dose.', says: 'They give the ferritin clue.', saysPassage: 'p1' }), passages, 'q')).toEqual({ kind: 'notInNote', missing: 'The notes give no dose.', says: 'They give the ferritin clue.', key: 'p1' });
    expect(keepAsk(reply({ answerable: false, missing: 'No dose.', says: 'They say 40 mg.', saysPassage: 'p1' }), passages, 'Is it 40 mg?')).toEqual({ kind: 'notInNote', missing: 'No dose.', says: null, key: null });
    // What is missing may repeat the doctor's own number, never bring one of the model's.
    expect(keepAsk(reply({ answerable: false, missing: 'Your notes do not say 40 mg.' }), passages, 'Is it 40 mg?')).toEqual({ kind: 'notInNote', missing: 'Your notes do not say 40 mg.', says: null, key: null });
    expect(keepAsk(reply({ answerable: false, missing: 'Your notes give no dose; it is usually 500 mg twice daily for 14 days.' }), passages, 'What dose?')).toEqual({ kind: 'ungrounded', why: 'number' });
    expect(keepAsk(reply({ answerable: false, missing: 'No dose.', says: 'Something.', saysPassage: 'p9' }), passages, 'q')).toEqual({ kind: 'notInNote', missing: 'No dose.', says: null, key: null });
    expect(keepAsk(reply({ answerable: false }), passages, 'q')).toEqual({ kind: 'ungrounded', why: 'no-citation' });
  });
});

describe('openers', () => {
  it('keeps two distinct questions of a sensible length', () => {
    expect(keepOpeners(['Why?', 'Why does ferritin rise here?', 'Why does  ferritin rise here?', 'What else causes it?', 'Third one here?'])).toEqual(['Why does ferritin rise here?', 'What else causes it?']);
  });
});
