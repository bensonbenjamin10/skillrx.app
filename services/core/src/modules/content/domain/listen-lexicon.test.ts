import { describe, expect, it } from 'vitest';
import { compileLexicon, lexiconIssues, LISTEN_LEXICON, LISTEN_LEXICON_DATA, speak } from './listen-lexicon';

const say = (t: string) => speak(t, LISTEN_LEXICON);

describe('Listen: the pronunciation lexicon', () => {
  it('says "Rx" as "Rex" (canon 07), never inside another word', () => {
    expect(say('Ask Rx about this line.')).toBe('Ask Rex about this line.');
    expect(say("Rx's answer, and Rx.")).toBe("Rex's answer, and Rex.");
    expect(say('SkillRx walks it with you.')).toBe('Skill Rex walks it with you.');
    expect(say('RxAnchor and Rxn stay as they are; so does TRx.')).toBe('RxAnchor and Rxn stay as they are; so does TRx.');
    expect(say('RX, rx and Rx.')).toBe('Rex, Rex and Rex.');
  });

  it('an arrow, a chain of numbers and a capital "E.g." (review L4)', () => {
    expect(say('Fever -> rash -> shock.')).toBe('Fever leads to rash leads to shock.');
    expect(say('x > 3 and y → z.')).toBe('x more than 3 and y leads to z.');
    expect(say('The 1-2-3 rule; on 2026-12-14.')).toBe('The 1-2-3 rule; on 2026-12-14.');
    expect(say('pH 7.0-7.2, 12–15 days.')).toBe('pH 7.0 to 7.2, 12 to 15 days.');
    expect(say('E.g. Malaria.')).toBe('For example Malaria.');
    expect(say('10 mg/kg/day, then 5 mg/kg.')).toBe('10 milligrams per kilogram a day, then 5 milligrams per kilogram.');
  });

  it('says ranges, signs and units the way a doctor says them', () => {
    expect(say('Give 2–3 doses.')).toBe('Give 2 to 3 doses.');
    expect(say('Fever above 38.3°C.')).toBe('Fever above 38.3 degrees Celsius.');
    expect(say('Neutrophils <0.5 ×10⁹/L, platelets ≥150.')).toBe('Neutrophils less than 0.5 times ten to the nine per litre, platelets at least 150.');
    expect(say('Glucose 250 mg/dL (13.9 mmol/L), MAP ≤ 65 mmHg.')).toBe('Glucose 250 milligrams per decilitre (13.9 millimoles per litre), MAP at most 65 millimetres of mercury.');
    expect(say('Fever spikes + salmon rash.')).toBe('Fever spikes plus salmon rash.');
  });

  it('spells the acronyms a voice would read as words, and leaves the rest of a word alone', () => {
    expect(say('Classic FUO, AKI and CAP.')).toBe('Classic F U O, A K I and C A P.');
    expect(say('A CAPital idea.')).toBe('A CAPital idea.');
    expect(say('Treat e.g. ceftriaxone, i.e. a third-generation drug.')).toBe('Treat for example ceftriaxone, that is a third-generation drug.');
  });

  it('only changes the spoken text: the same text always gives the same words', () => {
    const t = 'Rx says 2–3 g.';
    expect(say(t)).toBe(say(t));
    expect(t).toBe('Rx says 2–3 g.');
  });

  it('the lexicon file is valid, and every entry says something', () => {
    expect(lexiconIssues(LISTEN_LEXICON_DATA)).toEqual([]);
    expect(LISTEN_LEXICON.rules.length).toBe(LISTEN_LEXICON_DATA.entries.length);
  });

  it('refuses a broken lexicon, so it never reaches a voice', () => {
    expect(lexiconIssues({})).toEqual(['the lexicon has no `entries` list']);
    expect(lexiconIssues({ version: 1, entries: [{ write: 'a', pattern: 'b', say: 'c' }, { write: 'x', say: '' }, { pattern: '(', say: 'y' }, { write: 'x', say: 'z' }] })).toEqual([
      'entry 1 needs exactly one of "write" and "pattern"',
      'entry 2 says nothing',
      'entry 3: the pattern is not a valid regular expression',
      'entry 4: "x" is listed twice',
    ]);
    expect(lexiconIssues({ entries: [] })).toEqual(['the lexicon needs a whole-number `version` from 1']);
    expect(() => compileLexicon({ version: 1, entries: [{ say: 'nothing to replace' }] })).toThrow(/listen lexicon/);
  });

  it('applies entries in their order', () => {
    const lex = compileLexicon({ version: 1, entries: [{ write: 'ab', say: 'first' }, { write: 'a', say: 'second' }] });
    expect(speak('ab a', lex)).toBe('first second');
  });
});
