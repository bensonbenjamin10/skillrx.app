import { describe, expect, it } from 'vitest';
import { sectionsRead } from './stats';

describe('the first win section count', () => {
  it('reads sections when the server sends them', () => {
    expect(sectionsRead({ sections: 5, blocksRead: 5 })).toBe(5);
  });
  it('falls back to blocksRead from a server before the section count', () => {
    expect(sectionsRead({ blocksRead: 7 })).toBe(7);
  });
  it('shows 0, never undefined, when neither is sent', () => {
    expect(sectionsRead({})).toBe(0);
  });
});
