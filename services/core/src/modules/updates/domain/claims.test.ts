import { describe, expect, it } from 'vitest';
import { ORIGINAL, ORIGINAL_URL, updateDoc } from '../../../../test/fixtures/update';
import { checkClaims, numbersOf, quoteFound } from './claims';

const originals = new Map([[ORIGINAL_URL, ORIGINAL]]);
const claim = (c: object) => updateDoc('a-b', { claims: [{ id: 'c1', text: 'About 250 mL at a time', quote: 'volumes of fluid (e.g. 250 mL) are appropriate', url: ORIGINAL_URL, sourceName: 'WHO', ...c }] });
const first = (c: object) => checkClaims(claim(c), originals)[0]!;

describe('a claim against its original', () => {
  it('finds a quote whatever the line breaks, hyphens and quote marks of a PDF', () => {
    expect(quoteFound('“resusci-\ntation of adults”, within 3 hours', 'the resuscitation of adults within 3\nhours')).toBe(true);
    expect(quoteFound('a dose of 1.5 mg', 'a dose of 15 mg')).toBe(false);
    expect(quoteFound('MAP < 60 mmHg here', 'MAP > 60 mmHg here')).toBe(false);
    expect(quoteFound('fluid', 'fluid')).toBe(false); // too short to prove anything
  });

  it('is supported only when the words are there and hold every number it writes', () => {
    expect(first({}).state).toBe('supported');
    expect(first({ text: 'About 500 mL at a time' })).toMatchObject({ state: 'look', why: '500 is not in the words quoted' });
    expect(first({ quote: 'large volumes of fluid are appropriate' })).toMatchObject({ state: 'look', why: 'These words were not found in the original' });
    expect(first({ url: 'https://example.org/closed' })).toMatchObject({ state: 'look', why: 'The original could not be opened by the checker' });
    expect(first({ quote: null })).toMatchObject({ state: 'unsourced' });
  });

  it('asks about a number the update writes that no quote holds, and about a line the second reader doubts', () => {
    const d = updateDoc('a-b', { change: 'Give about 750 mL, then look at the patient again.' });
    expect(checkClaims(d, originals).filter((c) => c.state !== 'supported')).toEqual([expect.objectContaining({ id: 'number-750', state: 'look', why: 'No claim gives a source for 750' })]);
    const doubted = checkClaims(updateDoc('a-b'), originals, [{ claimId: 'c2', words: '', why: 'It says so only for newborns' }, { claimId: null, words: 'Give 250 mL at a time.', why: 'It suggests, it does not order' }]);
    expect(doubted.map((c) => [c.id, c.state])).toEqual([['c1', 'supported'], ['c2', 'look'], [expect.stringMatching(/^line-[a-z0-9]+$/), 'look']]);
  });

  it('lists every doubt and every loose number, and reads the words a screen reader says', () => {
    const lines = Array.from({ length: 25 }, (_, i) => `Line ${i}`);
    expect(checkClaims(updateDoc('a-b'), originals, lines.map((words) => ({ claimId: null, words, why: 'Not there' }))).filter((c) => c.id.startsWith('line-'))).toHaveLength(25);
    const d = updateDoc('a-b', { notes: [{ slug: 'shock', line: 'It still says 400 mL' }] });
    d.hero = { ...d.hero, alt: 'Drawing: a drip of 900 mL' };
    expect(checkClaims(d, originals).filter((c) => c.state === 'look').map((c) => c.id)).toEqual(['number-900', 'number-400']);
  });

  it('knows a fall from a rise, and a number written as a word', () => {
    expect(quoteFound('a mean change of −2.5 mmHg', 'a mean change of 2.5 mmHg')).toBe(false);
    expect(quoteFound('a mean change of −2.5 mmHg', 'a mean change of -2.5 mmHg')).toBe(true);
    expect(quoteFound('2.5 mmHg lower than placebo', 'was −2.5 mmHg lower than placebo')).toBe(false);
    expect(first({ text: 'Pressure changed by −250 mL' })).toMatchObject({ state: 'look', why: expect.stringContaining('sign') });
    expect(quoteFound('a target of 60–65 mmHg', 'a target of 60-65 mmHg')).toBe(true);
    expect(first({ text: 'Up to three doses of 250 mL' })).toMatchObject({ state: 'look', why: '3 is not in the words quoted' });
    expect(checkClaims(updateDoc('a-b', { change: 'Give it seven times, and look at the patient again after each.' }), originals).map((c) => c.id)).toContain('number-7');
  });

  it('reads numbers as a doctor would', () => {
    expect(numbersOf('3,000 people, 0.60 (0.43 to 0.83), 1 000 mL, 1·5 mg')).toEqual(['3000', '0.6', '0.43', '0.83', '1000', '1.5']);
  });
});
