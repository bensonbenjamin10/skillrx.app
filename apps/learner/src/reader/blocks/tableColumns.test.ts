import { describe, expect, it } from 'vitest';
import { CELL_CHROME, EM_PER_CHAR, longestWord, MIN_COLUMN, tableAsRows, tableColumns } from './tableColumns';

const cell = (text: string) => [{ text }];

describe('a table sized by its words (round 3, A15)', () => {
  it('finds the longest unbreakable run: spaces, hyphens and slashes are break points', () => {
    expect(longestWord('Any patient, not immunocompromised')).toBe('immunocompromised'.length);
    expect(longestWord('Nosocomial (healthcare-associated)')).toBe('(healthcare-'.length);
    expect(longestWord('PaO2/FiO2')).toBe(5);
  });

  it('in the apps a hyphenated compound is one word: Android broke "Healthcare-ass / ociated" (device test, 12 Dec)', () => {
    expect(longestWord('Healthcare-associated', false)).toBe('Healthcare-associated'.length);
    expect(longestWord('PaO2/FiO2', false)).toBe(9);
    const web = tableColumns(['Setting'], [[cell('Healthcare-associated')]], 200, 15, 13);
    const app = tableColumns(['Setting'], [[cell('Healthcare-associated')]], 200, 15, 13, 1, false);
    expect(app.natural).toBeGreaterThan(web.natural);
    expect(app.natural).toBeGreaterThanOrEqual(Math.ceil('Healthcare-associated'.length * 15 * EM_PER_CHAR + CELL_CHROME));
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

describe('rows of lines only for a table whose first column names its rows (round 4, R4-01)', () => {
  const t = (extra: Partial<Parameters<typeof tableAsRows>[0]>) => tableAsRows({ rowHeaders: true, columns: 3, natural: 300, contentWidth: 336, phone: true, rowsFrom: 3, ...extra });
  it('a phone draws rows of lines for a row-headed table of three columns, or two that do not fit', () => {
    expect(t({})).toBe(true);
    expect(t({ columns: 2, natural: 400, contentWidth: 266 })).toBe(true);
    expect(t({ columns: 2, natural: 240 })).toBe(false);
  });
  it('independent columns (major vs minor criteria) stay a grid that scrolls, at every size', () => {
    expect(t({ rowHeaders: undefined })).toBe(false);
    expect(t({ rowHeaders: false, columns: 2, natural: 400, contentWidth: 266 })).toBe(false);
  });
  it('never on tablet or web', () => {
    expect(t({ phone: false })).toBe(false);
  });
});
