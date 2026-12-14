import { describe, expect, it } from 'vitest';
import { lastPage } from './reader.service';

describe('a chapter’s last page, as the whole-book read answers it', () => {
  it('is the stored one when there is one', () => {
    expect(lastPage({ pageFrom: 1009, pageTo: 1019 }, { pageFrom: 1020 })).toBe(1019);
    expect(lastPage({ pageFrom: 3851, pageTo: 3860 }, undefined)).toBe(3860);
  });
  it('a chapter saved without one ends where the next begins; only the last chapter stays open-ended', () => {
    expect(lastPage({ pageFrom: 1009, pageTo: null }, { pageFrom: 2296 })).toBe(2295);
    expect(lastPage({ pageFrom: 3851, pageTo: null }, undefined)).toBeNull();
  });
  it('never ends before it starts: two chapters on one page, or a later chapter typed with an earlier page', () => {
    expect(lastPage({ pageFrom: 40, pageTo: null }, { pageFrom: 40 })).toBe(40);
    expect(lastPage({ pageFrom: 3851, pageTo: null }, { pageFrom: 100 })).toBe(3851);
  });
});
