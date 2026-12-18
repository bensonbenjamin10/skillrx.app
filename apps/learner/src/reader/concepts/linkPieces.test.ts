import { describe, expect, it } from 'vitest';
import { linkPieces } from './linkPieces';

const spans = [{ text: 'Start with ' }, { text: 'culture-negative endocarditis', concept: 'culture-negative-ie' }, { text: ' in mind.' }];

describe('linkPieces', () => {
  it('names a whole link as first and last', () => {
    const p = linkPieces(spans);
    expect(p.next('Start with ')).toBeNull();
    expect(p.next('culture-negative endocarditis')).toEqual({ whole: 'culture-negative endocarditis', first: true, last: true, index: 0 });
    expect(p.next(' in mind.')).toBeNull();
  });

  it('marks the first and last of a link cut in three', () => {
    const p = linkPieces(spans);
    p.next('Start with ');
    expect(p.next('culture-')).toEqual({ whole: 'culture-negative endocarditis', first: true, last: false, index: 0 });
    expect(p.next('negative')).toEqual({ whole: 'culture-negative endocarditis', first: false, last: false, index: 0 });
    expect(p.next(' endocarditis')).toEqual({ whole: 'culture-negative endocarditis', first: false, last: true, index: 0 });
  });
});
