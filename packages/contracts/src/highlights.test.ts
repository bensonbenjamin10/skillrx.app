import { describe, expect, it } from 'vitest';
import { HIGHLIGHT_BATCH_MAX, KeepHighlightsBody } from './highlights';

const turn = '0b1c9a52-6d3e-4c1f-9a45-1f2e3d4c5b6a';
const mark = (n: number, more: object = {}) => ({ n, anchor: { block: `b${n}` }, ...more });
const body = (over: object = {}) => ({ topic: 'fuo', version: 3, origin: { by: 'doctor' }, marks: [mark(1)], ...over });
const ok = (b: unknown) => KeepHighlightsBody.safeParse(b).success;

describe('KeepHighlightsBody', () => {
  it("takes the doctor's own mark and Rx's marks with their ask", () => {
    expect(ok(body())).toBe(true);
    expect(ok(body({ origin: { by: 'rx', turn }, marks: [mark(1, { label: 'The clue' }), mark(2, { anchor: { block: 'b2', part: 'r1', cell: 0, range: [3, 9] } })] }))).toBe(true);
  });
  it('each mark has its own number, from 1', () => {
    expect(ok(body({ marks: [mark(1), mark(1)] }))).toBe(false);
    expect(ok(body({ marks: [mark(0)] }))).toBe(false);
    expect(ok(body({ marks: [mark(100)] }))).toBe(false);
  });
  it('one to twenty marks', () => {
    expect(ok(body({ marks: [] }))).toBe(false);
    expect(ok(body({ marks: Array.from({ length: HIGHLIGHT_BATCH_MAX }, (_, i) => mark(i + 1)) }))).toBe(true);
    expect(ok(body({ marks: Array.from({ length: HIGHLIGHT_BATCH_MAX + 1 }, (_, i) => mark(i + 1)) }))).toBe(false);
  });
  it('a word mark drawn with the pen names its style, colour and the app id; the ids are its own, any case, never nil (R1-24a)', () => {
    const id = '3F2B1C4D-5E6F-4A1B-8C9D-0E1F2A3B4C5D';
    expect(ok(body({ marks: [mark(1, { style: 'underline', colour: 'red', id })] }))).toBe(true);
    expect(KeepHighlightsBody.parse(body({ marks: [mark(1, { id })] })).marks[0]!.id).toBe(id.toLowerCase());
    expect(ok(body({ marks: [mark(1, { style: 'scribble' })] }))).toBe(false);
    expect(ok(body({ marks: [mark(1, { colour: 'green' })] }))).toBe(false);
    expect(ok(body({ marks: [mark(1, { id: 'not-an-id' })] }))).toBe(false);
    expect(ok(body({ marks: [mark(1, { id: '00000000-0000-0000-0000-000000000000' })] }))).toBe(false);
    expect(ok(body({ marks: [mark(1, { id }), mark(2, { id: id.toLowerCase() })] }))).toBe(false);
  });
  it("Rx's marks name their ask; nothing else is an origin", () => {
    expect(ok(body({ origin: { by: 'rx' } }))).toBe(false);
    expect(ok(body({ origin: { by: 'rx', turn: 'not-an-id' } }))).toBe(false);
    expect(ok(body({ origin: { by: 'admin' } }))).toBe(false);
    expect(ok(body({ origin: { by: 'doctor', turn } }))).toBe(false);
  });
  it('a range runs forward, and nothing rides along that the contract does not name', () => {
    expect(ok(body({ marks: [mark(1, { anchor: { block: 'b1', range: [9, 3] } })] }))).toBe(false);
    expect(ok(body({ marks: [mark(1, { anchor: { block: 'b1', range: [3, 3] } })] }))).toBe(false);
    expect(ok(body({ marks: [mark(1, { ink: 'red' })] }))).toBe(false);
    expect(ok(body({ words: 'the note text' }))).toBe(false);
    expect(ok(body({ marks: [mark(1, { label: 'x'.repeat(201) })] }))).toBe(false);
    expect(ok(body({ version: 0 }))).toBe(false);
  });
});
