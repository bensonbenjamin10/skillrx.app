import { describe, expect, it } from 'vitest';
import { compileLexicon, lexiconIssues, LISTEN_LEXICON, LISTEN_LEXICON_DATA, speak } from './listen-lexicon';

const say = (t: string) => speak(t, LISTEN_LEXICON);

describe('Listen: the pronunciation lexicon', () => {
  it('says "Rx" as "Rex" (canon 07), never inside another word', () => {
    expect(say('Ask Rx about this line.')).toBe('Ask Rex about this line.');
    expect(say("Rx's answer, and Rx.")).toBe("Rex's answer, and Rex.");
    expect(say('SkillRx walks it with you.')).toBe('Skill Rex walks it with you.');
    expect(say('RxAnchor and Rxn stay as they are; so does TRx.')).toBe('RxAnchor and Rxn stay as they are; so does TRx.');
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
    expect(lexiconIssues({ entries: [{ write: 'a', pattern: 'b', say: 'c' }, { write: 'x', say: '' }, { pattern: '(', say: 'y' }, { write: 'x', say: 'z' }] })).toEqual([
      'entry 1 needs exactly one of "write" and "pattern"',
      'entry 2 says nothing',
      'entry 3: the pattern is not a valid regular expression',
      'entry 4: "x" is listed twice',
    ]);
    expect(() => compileLexicon({ entries: [{ say: 'nothing to replace' }] })).toThrow(/listen lexicon/);
  });

  it('applies entries in their order', () => {
    const lex = compileLexicon({ entries: [{ write: 'ab', say: 'first' }, { write: 'a', say: 'second' }] });
    expect(speak('ab a', lex)).toBe('first second');
  });
});
