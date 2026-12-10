import { describe, expect, it } from 'vitest';
import { publicNameOf } from './public-name';

describe('publicNameOf', () => {
  it('is the display name, then the credentials; nobody without a name', () => {
    expect(publicNameOf('A. Rao', 'MD')).toBe('A. Rao, MD');
    expect(publicNameOf('A. Rao', null)).toBe('A. Rao');
    expect(publicNameOf(null, 'MD')).toBeNull();
  });
});
