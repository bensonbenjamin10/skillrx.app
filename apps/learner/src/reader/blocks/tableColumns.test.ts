import { describe, expect, it } from 'vitest';
import { CELL_CHROME, EM_PER_CHAR, longestWord, MIN_COLUMN, tableColumns } from './tableColumns';

const cell = (text: string) => [{ text }];

describe('a table sized by its words (round 3, A15)', () => {
  it('finds the longest unbreakable run: spaces, hyphens and slashes are break points', () => {
    expect(longestWord('Any patient, not immunocompromised')).toBe('immunocompromised'.length);
    expect(longestWord('Nosocomial (healthcare-associated)')).toBe('(healthcare-'.length);
    expect(longestWord('PaO2/FiO2')).toBe(5);
  });

  it('never gives a column less than its longest word, so "immunocompromised" is never broken', () => {
    const { widths } = tableColumns(['Kind', 'Who'], [[cell('Classic'), cell('Any patient, not immunocompromised')]], 300, 15, 13);
    expect(widths[1]).toBeGreaterThanOrEqual(Math.ceil('immunocompromised'.length * 15 * EM_PER_CHAR + CELL_CHROME));
    expect(widths.reduce((a, b) => a + b, 0)).toBe(300);
  });

  it('shares the spare room by how much each column says', () => {
    const { widths } = tableColumns(['A', 'B'], [[cell('TB'), cell('a long sentence of many short words that wraps')]], 600, 15, 13);
    expect(widths[1]!).toBeGreaterThan(widths[0]!);
    expect(widths[0]).toBeGreaterThanOrEqual(MIN_COLUMN);
  });

  it('runs wider than its view (and scrolls) when the words alone need more room', () => {
    const s = tableColumns(['a', 'b', 'c'], [[cell('immunocompromised'), cell('immunocompromised'), cell('immunocompromised')]], 320, 15, 13);
    expect(s.natural).toBeGreaterThan(320);
    expect(s.widths.reduce((a, b) => a + b, 0)).toBe(s.natural);
  });
  it('scales the words by the doctor\u2019s text size, so an accessibility size never breaks a word', () => {
    const rows = [[cell('immunocompromised'), cell('TB')]];
    const at1 = tableColumns(['A', 'B'], rows, 200, 15, 13);
    const at2 = tableColumns(['A', 'B'], rows, 200, 15, 13, 2);
    expect(at2.widths[0]).toBe(Math.ceil(17 * 15 * 2 * EM_PER_CHAR + CELL_CHROME));
    expect(at2.natural).toBeGreaterThan(at1.natural);
  });
});
