import { describe, expect, it } from 'vitest';
import { isControl, keyAction } from './keys';

describe('recall keys on the web (board "Recall, web")', () => {
  it('Space shows the answer; then 1 Forgot, 2 Hard, 3 Got it', () => {
    expect(keyAction(' ', false, true)).toEqual({ kind: 'reveal' });
    expect(keyAction('3', false, true)).toBeNull(); // no rating before the answer
    expect(keyAction('1', true, true)).toEqual({ kind: 'rate', rating: 'forgot' });
    expect(keyAction('2', true, true)).toEqual({ kind: 'rate', rating: 'hard' });
    expect(keyAction('3', true, true)).toEqual({ kind: 'rate', rating: 'gotIt' });
  });
  it('Space and Enter after the answer opens rate nothing: no filled default is assumed (Rx could not check: none is)', () => {
    expect(keyAction('Enter', true, true)).toBeNull();
    expect(keyAction(' ', true, true)).toBeNull();
  });
  it('never while typing or with a modifier, and nothing for other keys', () => {
    expect(keyAction('1', true, false)).toBeNull();
    expect(keyAction('x', true, true)).toBeNull();
    expect(keyAction('toString', true, true)).toBeNull();
  });
  it('Space and Enter on a focused link, button or field are left to it', () => {
    expect(isControl('A', null)).toBe(true);
    expect(isControl('DIV', 'link')).toBe(true);
    expect(isControl('div', 'button')).toBe(true);
    expect(isControl('DIV', null)).toBe(false);
    expect(isControl('H2', 'heading')).toBe(false);
  });
});
