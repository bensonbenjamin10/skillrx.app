import { describe, expect, it } from 'vitest';
import { tableRowLabel } from './tableLabel';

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
