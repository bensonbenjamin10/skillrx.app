import { describe, expect, it } from 'vitest';
import { listenRanges, sentenceRanges, splitLong } from './listen-sentences';

const cut = (text: string) => sentenceRanges(text).map(([a, b]) => text.slice(a, b));

describe('Listen: the sentence split', () => {
  it('splits at a full stop, question mark or exclamation followed by a space and a capital', () => {
    expect(cut('Fever is common. Rash is not! Is it Still’s? Think again.')).toEqual(['Fever is common.', 'Rash is not!', 'Is it Still’s?', 'Think again.']);
  });

  it('never splits after an abbreviation: e.g., i.e., vs., Dr., et al., Fig.', () => {
    expect(cut('Give a drug, e.g. Ceftriaxone, early. Then wait.')).toEqual(['Give a drug, e.g. Ceftriaxone, early.', 'Then wait.']);
    expect(cut('Dr. Durack named them. Petersdorf vs. Beeson was earlier.')).toEqual(['Dr. Durack named them.', 'Petersdorf vs. Beeson was earlier.']);
    expect(cut('As Durack et al. Showed in 1991. See Fig. 3 for it.')).toEqual(['As Durack et al. Showed in 1991.', 'See Fig. 3 for it.']);
    expect(cut('The rule, i.e. Three weeks, holds.')).toEqual(['The rule, i.e. Three weeks, holds.']);
  });

  it('never splits inside a decimal, a dotted unit or before a lower-case word', () => {
    expect(cut('Fever above 38.3 °C counts. A pH of 7.21 is acidosis.')).toEqual(['Fever above 38.3 °C counts.', 'A pH of 7.21 is acidosis.']);
    expect(cut('Ferritin was 8,000 ng/mL. then it fell.')).toEqual(['Ferritin was 8,000 ng/mL. then it fell.']);
    expect(cut('Start 0.1 U/kg/h. Check glucose hourly.')).toEqual(['Start 0.1 U/kg/h.', 'Check glucose hourly.']);
  });

  it('a single letter with a dot is an initial or a genus, not an end', () => {
    expect(cut('S. Aureus is the commonest. E. coli is rare.')).toEqual(['S. Aureus is the commonest.', 'E. coli is rare.']);
    expect(cut('C. difficile follows antibiotics.')).toEqual(['C. difficile follows antibiotics.']);
    expect(cut('As J. Smith wrote. Then stop.')).toEqual(['As J. Smith wrote.', 'Then stop.']);
  });

  it('a single capital named by the word before it ends a sentence: vitamin K, hepatitis B, group A (review L1)', () => {
    expect(cut('Give vitamin K. Then check INR.')).toEqual(['Give vitamin K.', 'Then check INR.']);
    expect(cut('Hepatitis B. It spreads by blood.')).toEqual(['Hepatitis B.', 'It spreads by blood.']);
    expect(cut('Think of group A. Strep is the cause.')).toEqual(['Think of group A.', 'Strep is the cause.']);
    expect(cut('Give vitamin K. aureus is not a word here.')).toEqual(['Give vitamin K. aureus is not a word here.']);
  });

  it('ends at a sentence-ending abbreviation like "etc." or "min." when a capital follows', () => {
    expect(cut('Check urea, creatinine etc. Then repeat.')).toEqual(['Check urea, creatinine etc.', 'Then repeat.']);
    expect(cut('Repeat every 15 min. Check potassium.')).toEqual(['Repeat every 15 min.', 'Check potassium.']);
  });

  it('a list number opening a line is not an end; a line break always is', () => {
    expect(cut('1. Fever\n2. Rash with joints\nNo third.')).toEqual(['1. Fever', '2. Rash with joints', 'No third.']);
    expect(cut('Rose in 2023. Then fell.')).toEqual(['Rose in 2023.', 'Then fell.']);
  });

  it('keeps closing quotes and brackets with their sentence, and a run of dots as one end', () => {
    expect(cut('He said "stop." Then left. (It was late.) Done...')).toEqual(['He said "stop."', 'Then left.', '(It was late.)', 'Done...']);
    expect(cut('Call it "typhoid." The Widal lies.')).toEqual(['Call it "typhoid."', 'The Widal lies.']);
  });

  it('ranges are trimmed and cut back to the text exactly; nothing gives none', () => {
    const t = '  Two spaces.   Then more.  ';
    expect(sentenceRanges(t)).toEqual([[2, 13], [16, 26]]);
    expect(sentenceRanges('')).toEqual([]);
    expect(sentenceRanges('   ')).toEqual([]);
    expect(cut('No stop at the end')).toEqual(['No stop at the end']);
  });
});

describe('Listen: a long item is split at its clauses', () => {
  it('splits above the limit after "; " first, greedily, then after ", "', () => {
    const t = 'aaaa aaaa; bbbb bbbb; cccc cccc; dddd dddd.';
    expect(splitLong(t, [0, t.length], 22).map(([a, b]) => t.slice(a, b))).toEqual(['aaaa aaaa; bbbb bbbb;', 'cccc cccc; dddd dddd.']);
    const c = 'one two three, four five six, seven eight nine.';
    expect(splitLong(c, [0, c.length], 30).map(([a, b]) => c.slice(a, b))).toEqual(['one two three, four five six,', 'seven eight nine.']);
  });

  it('leaves a short item, or a clause with nowhere to split, whole', () => {
    expect(splitLong('short; item', [0, 11], 300)).toEqual([[0, 11]]);
    const one = 'x'.repeat(50);
    expect(splitLong(one, [0, 50], 20)).toEqual([[0, 50]]);
  });

  it('listenRanges splits sentences, then long ones, and every piece slices back to the text', () => {
    const t = `First short one. ${Array.from({ length: 40 }, (_, i) => `clause ${i}`).join('; ')}. Last.`;
    const pieces = listenRanges(t, 120);
    expect(pieces.length).toBeGreaterThan(4);
    for (const [a, b] of pieces) expect(b - a).toBeLessThanOrEqual(120);
    expect(pieces.map(([a, b]) => t.slice(a, b)).join(' ')).toBe(t);
  });
});
