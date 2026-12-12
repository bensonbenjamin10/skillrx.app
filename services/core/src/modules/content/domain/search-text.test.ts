import { describe, expect, it } from 'vitest';
import { allWordsQuery, anyWordQuery, excerpt, matchRanges, prefixQuery, quickRank, terms } from './search-text';

describe('search words', () => {
  it('keeps letters and digits only, lowercased and once each, so nothing reaches a tsquery as an operator', () => {
    expect(terms("Duke's  criteria & (IE) | !major:* HbA1c")).toEqual(['duke', 's', 'criteria', 'ie', 'major', 'hba1c']);
    expect(terms('  ')).toEqual([]);
    expect(allWordsQuery(['duke', 'crit'])).toBe('duke & crit');
    expect(prefixQuery(['duke', 'crit'])).toBe('duke & crit:*');
    expect(anyWordQuery(['duke', 'crit'])).toBe('duke | crit');
    expect(allWordsQuery([])).toBeNull();
  });
  it('bolds where the words start words, merging overlaps', () => {
    expect(matchRanges('Duke criteria; modified Duke', ['duke'])).toEqual([
      [0, 4],
      [24, 28],
    ]);
    expect(matchRanges('Reduke', ['duke'])).toEqual([]);
    expect(matchRanges('criteria', ['crit', 'criteria'])).toEqual([[0, 8]]);
  });
  it('cuts an excerpt around the first match at word boundaries, with ellipses where it was cut', () => {
    const text = `${'Long opening words that do not match anything at all. '.repeat(4)}Blood cultures are the key test in endocarditis. ${'Trailing words go on. '.repeat(10)}`;
    const e = excerpt(text, ['cultures'], 100);
    expect(e.excerpt.startsWith('…')).toBe(true);
    expect(e.excerpt.endsWith('…')).toBe(true);
    expect(e.excerpt.length).toBeLessThanOrEqual(102);
    const [from, to] = e.matches[0]!;
    expect(e.excerpt.slice(from, to)).toBe('cultures');
    expect(excerpt('Short text.', ['x'], 100)).toEqual({ excerpt: 'Short text.', matches: [] });
  });
  it('ranks quick titles: exact, then prefix, then every word starting a word, then contains', () => {
    const r = (title: string, q: string) => quickRank(title, q, terms(q));
    expect(r('Infective endocarditis', 'infective endocarditis')).toBe(0);
    expect(r('Infective endocarditis', 'infective endo')).toBe(1);
    expect(r('Endocarditis, infective', 'infective endo')).toBe(2);
    expect(r('Prosthetic valve endocarditis', 'valve endo')).toBe(1 + 1);
    expect(r('Hyperkalaemia', 'kalaemia')).toBe(3);
    expect(r('Pneumonia', 'kalaemia')).toBeNull();
  });
});
