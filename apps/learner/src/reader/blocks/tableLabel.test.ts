import { describe, expect, it } from 'vitest';
import { rowsHeading, tableRowLabel } from './tableLabel';

describe('a split table read by a screen reader', () => {
  it('reads each row whole: its name, then every column name with its value', () => {
    expect(tableRowLabel(['Feature', 'Pain', 'Onset'], [[{ text: 'Lung' }], [{ text: 'dull', bold: true }, { text: ' ache' }], [{ text: 'slow' }]])).toBe(
      'Lung. Pain: dull ache. Onset: slow.',
    );
  });
  it('names an empty cell and survives a missing column name', () => {
    expect(tableRowLabel(['Feature', ''], [[{ text: 'Liver' }], [{ text: '' }]])).toBe('Liver. blank.');
  });
});

describe('the line over a phone’s table (board ReaderPhoneTable)', () => {
  const c = (s: string) => [{ text: s }];
  const row = [c('Osler nodes'), c('Painful'), c('Immune')];
  it('says what each row’s lines are, in order', () => {
    expect(rowsHeading(['Sign', 'What you see', 'Mechanism'], [row])).toBe('What you see, then mechanism');
    expect(rowsHeading(['Drug', 'Dose'], [[c('Ceftriaxone'), c('2 g')]])).toBe('Dose');
    expect(rowsHeading(['Drug', 'Dose', 'Use in ICU'], [row])).toBe('Dose, then use in ICU');
  });
  it('is not used where a row could be misread: things compared, three lines, a blank cell', () => {
    expect(rowsHeading(['Feature', 'Measles', 'Rubella'], [row])).toBeNull();
    expect(rowsHeading(['Feature', 'Low-risk patient', 'High-risk patient'], [row])).toBeNull();
    expect(rowsHeading(['Drug', 'Dose', 'Use', 'Notes'], [[...row, c('x')]])).toBeNull();
    expect(rowsHeading(['Sign', 'What you see', 'Mechanism'], [[c('Osler nodes'), c(''), c('Immune')]])).toBeNull();
    expect(rowsHeading(['Sign', '', 'Mechanism'], [row])).toBeNull();
  });
});
