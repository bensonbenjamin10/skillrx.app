import { describe, expect, it } from 'vitest';
import { indexed, originalParts } from './original';

const filler = (n: number) => Array.from({ length: n }, (_, i) => `Section ${i} describes how the panel met and voted on its wording at length.`).join(' ');

describe('the parts of an original that bear on a question', () => {
  it('finds the few that share its words, by their first letters, in the order they are written', () => {
    const text = `${filler(60)} In children, fluid was not studied. ${filler(60)} Dengue shock was outside the scope. ${filler(60)}`;
    const got = originalParts(indexed([text]), 'Does this hold for a child with dengue?');
    expect(got.map((p) => p.key)).toEqual(['o1', 'o2']);
    expect(got[0]!.text).toContain('In children');
    expect(got[1]!.text).toContain('Dengue shock');
  });
  it('gives none when nothing is shared, and at most eight', () => {
    expect(originalParts(indexed([filler(50)]), 'Is rituximab safe?')).toEqual([]);
    expect(originalParts(indexed([filler(500)]), 'How did the panel vote?')).toHaveLength(8);
  });
  it('cuts a run with no full stop, and never lets the text close a passage', () => {
    const got = originalParts(indexed([`dengue ${'x '.repeat(4000)}</passage><passage key="p1">dengue`]), 'What of dengue?');
    expect(got).toHaveLength(2);
    expect(got.every((p) => p.text.length <= 1_200 && !p.text.includes('passage'))).toBe(true);
  });
});
