import { afterEach, describe, expect, it } from 'vitest';
import { askTip, tipTurn } from './tipTurn';

afterEach(() => {
  for (const id of ['me', 'library', 'search']) askTip(id, false);
});

describe('one tip at a time', () => {
  it('shows nobody until a tab asks', () => {
    expect(tipTurn()).toBeNull();
  });

  it('gives the turn to the tab that asked last, and back when it stops', () => {
    askTip('me', true); // the keyboard is on Me
    expect(tipTurn()).toBe('me');
    askTip('library', true); // the mouse rests on Library
    expect(tipTurn()).toBe('library');
    askTip('library', false); // the mouse leaves
    expect(tipTurn()).toBe('me');
    askTip('me', false);
    expect(tipTurn()).toBeNull();
  });

  it('keeps a tab in its place when it asks again while asking', () => {
    askTip('me', true);
    askTip('search', true);
    askTip('me', true);
    expect(tipTurn()).toBe('search');
  });
});
