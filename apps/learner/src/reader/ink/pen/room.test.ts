import { describe, expect, it } from 'vitest';
import { opensTools, PEN_CLEAR, PEN_START, penMode, roomAbovePen } from './mode';

describe('how the pen’s bar meets the note as it docks (R1-176 review H1)', () => {
  it('opened by a pen on the note: what was above her pen, less a line, may go under the bar; the words under her pen stay still', () => {
    // Pen down 500 px into the content, the note scrolled 200: 300 px of view above her pen.
    expect(roomAbovePen(500, 200)).toBe(300 - PEN_CLEAR);
    // Pen right under the view's top: nothing may go under, the note is pushed down and her stroke stays in view.
    expect(roomAbovePen(210, 200)).toBe(0);
  });
  it('opened from a button ("Draw with a finger", "Edit with the pen"): nothing goes under the bar', () => {
    expect(roomAbovePen(undefined, 200)).toBe(0);
  });
  it('only an act that opens closed tools sets the room', () => {
    expect(opensTools(PEN_START, { kind: 'penTouched', at: 10 })).toBe(true);
    expect(opensTools(PEN_START, { kind: 'finger', on: true })).toBe(true);
    expect(opensTools(PEN_START, { kind: 'finger', on: false })).toBe(false);
    expect(opensTools(penMode(PEN_START, { kind: 'penTouched' }), { kind: 'penTouched', at: 10 })).toBe(false);
    expect(opensTools(PEN_START, { kind: 'tool', tool: 'eraser' })).toBe(false);
  });
});
