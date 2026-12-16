import { describe, expect, it } from 'vitest';
import { decodeInk } from '../reader/ink/engine';
import { stroke, TABLET } from '../reader/ink/testInk';
import { cardInk, cardInkLabel } from './cardInk';

const { lines } = decodeInk([stroke({ block: 'b-a' }), stroke({ block: 'b-a', colour: 'blue' }), stroke({ block: 'b-c', fits: false })], [TABLET]);

describe('a recall card’s ink (board PenAcrossApp, "Recall: your ink comes with the card")', () => {
  it('is the ink on the block the card came from, and only that block’s', () => {
    expect(cardInk(lines, 'b-a')).toMatchObject({ dimmed: false });
    expect(cardInk(lines, 'b-a')!.lines.map((l) => l.colour)).toEqual(['red', 'blue']);
  });

  it('is dimmed when all of it was written before the block changed', () => expect(cardInk(lines, 'b-c')).toMatchObject({ dimmed: true }));

  it('is nothing when the card has no source block, she wrote nothing there, or the ink is not read yet', () => {
    expect(cardInk(lines, null)).toBeNull();
    expect(cardInk(lines, 'b-b')).toBeNull();
    expect(cardInk(null, 'b-a')).toBeNull();
  });

  it('is labelled by its section, as the board', () => expect(cardInkLabel('Duke criteria')).toBe('From the note: Duke criteria'));
});
