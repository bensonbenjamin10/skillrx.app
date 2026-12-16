import { describe, expect, it } from 'vitest';
import { inkSaved, onInkSaved } from './saved';

describe('ink saved (review M4)', () => {
  it('tells each listener which note, until it stops listening', () => {
    const heard: string[] = [];
    const off = onInkSaved((t) => heard.push(t));
    inkSaved('fuo');
    off();
    inkSaved('endocarditis');
    expect(heard).toEqual(['fuo']);
  });
});
