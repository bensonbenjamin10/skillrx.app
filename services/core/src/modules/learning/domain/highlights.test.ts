import { KeepHighlightsBody } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { anchorOf, bodyKey, fitsNow, judge, labelOf, outcomeOf, type Place, placeKey, placeOf, type PlaceNow, type StoredHighlight, type Look, namedLook } from './highlights';

const place = (block: string, part: string | null = null, range: [number, number] | null = null, cell: number | null = null): Place => ({ block, part, cell, range });
const here = (print: string | null = null): PlaceNow => ({ ok: true, print });
const stored = (id: string, p: Place, print: string | null = null): StoredHighlight => ({ ...p, id, doctorId: 'd', batchId: 'b0', n: 1, topicSlug: 't', topicVersion: 1, print, origin: 'doctor', askId: null, label: null, style: 'highlight', colour: 'yellow', createdAt: new Date(0) });
const YELLOW: Look = { style: 'highlight', colour: 'yellow' };
const mark = (n: number, p: Place, label: string | null = null, look: Look = YELLOW, id: string | null = null, names: Partial<Look> | null = look === YELLOW ? null : look) => ({ n, place: p, label, id, look, names });

describe('a place', () => {
  it('goes to an anchor and back, with nothing set that the note does not name', () => {
    expect(anchorOf(place('b1'))).toEqual({ block: 'b1' });
    expect(anchorOf(place('b1', 'r2', [3, 9], 0))).toEqual({ block: 'b1', part: 'r2', cell: 0, range: [3, 9] });
    expect(placeOf({ block: 'b1', part: 'r2' })).toEqual(place('b1', 'r2'));
  });
  it('has one key, and another place has another', () => {
    const keys = [place('b1'), place('b1', 'r1'), place('b1', 'r1', null, 0), place('b1', 'r1', [0, 4], 0), place('b1', 'r1', [0, 5], 0), place('b2')].map(placeKey);
    expect(new Set(keys).size).toBe(keys.length);
    expect(placeKey(place('b1', 'r1', [0, 4]))).toBe(placeKey(placeOf({ block: 'b1', part: 'r1', range: [0, 4] })));
  });
});

describe('whether a highlight still fits the live note', () => {
  it('a whole block, row or item fits while the note has the place, whatever is edited inside it', () => {
    expect(fitsNow({ print: null }, here())).toBe(true);
    expect(fitsNow({ print: null }, { ok: false })).toBe(false);
    expect(fitsNow({ print: null }, undefined)).toBe(false);
  });
  it('a range fits only while the same words are there', () => {
    expect(fitsNow({ print: 'v1:aa' }, here('v1:aa'))).toBe(true);
    expect(fitsNow({ print: 'v1:aa' }, here('v1:bb'))).toBe(false);
    expect(fitsNow({ print: 'v1:aa' }, { ok: false })).toBe(false);
  });
});

describe('what becomes of each mark of a call', () => {
  const a = place('b1', 'i1');
  const b = place('b2', null, [0, 5]);
  const c = place('b3');

  it('a place the note does not have is dropped; the others are added, in the order sent', () => {
    const j = judge([mark(1, a), mark(2, b), mark(3, c)], [here(), { ok: false }, here()], [], 300);
    expect(j).toEqual([
      { n: 1, add: { n: 1, place: a, print: null, label: null, replaces: null, id: null, look: YELLOW } },
      { n: 2, reason: 'place' },
      { n: 3, add: { n: 3, place: c, print: null, label: null, replaces: null, id: null, look: YELLOW } },
    ]);
  });
  it('a place the doctor already has, and that fits, adds nothing', () => {
    const j = judge([mark(1, a), mark(2, b)], [here(), here('v1:aa')], [stored('h-a', a), stored('h-b', b, 'v1:aa')], 300);
    expect(j).toEqual([
      { n: 1, already: 'h-a' },
      { n: 2, already: 'h-b' },
    ]);
  });
  it('a highlight there that no longer fits is replaced by the new mark', () => {
    const j = judge([mark(2, b, 'The clue')], [here('v1:new')], [stored('h-b', b, 'v1:old')], 300);
    expect(j).toEqual([{ n: 2, add: { n: 2, place: b, print: 'v1:new', label: 'The clue', replaces: 'h-b', id: null, look: YELLOW } }]);
  });
  it('a highlight there that her eraser hid is replaced by the new mark, even where it still fits (Pen part 5b)', () => {
    const j = judge([mark(1, a)], [here()], [stored('h-a', a)], 300, new Set(), new Set(['h-a']));
    expect(j).toEqual([{ n: 1, add: { n: 1, place: a, print: null, label: null, replaces: 'h-a', id: null, look: YELLOW } }]);
  });
  it('a second mark of the call on the same place is the first one, whether that was added or already there', () => {
    expect(judge([mark(1, a), mark(2, a)], [here(), here()], [], 300)[1]).toEqual({ n: 2, sameAs: 1 });
    expect(judge([mark(1, a), mark(2, a)], [here(), here()], [stored('h-a', a)], 300)).toEqual([
      { n: 1, already: 'h-a' },
      { n: 2, already: 'h-a' },
    ]);
  });
  it('past the room the note has left, the rest are dropped, never the whole call; what is already there takes no room', () => {
    const j = judge([mark(1, a), mark(2, b), mark(3, c), mark(4, c)], [here(), here('v1:aa'), here(), here()], [stored('h-a', a)], 1);
    expect(j.map((x) => ('reason' in x ? x.reason : 'add' in x ? 'add' : 'already'))).toEqual(['already', 'add', 'limit', 'limit']);
    expect(judge([mark(1, a)], [here()], [], 0)).toEqual([{ n: 1, reason: 'limit' }]);
  });
});

describe('word marks drawn with the pen (R1-24a)', () => {
  const a = place('b1', 'i1', [0, 4]);
  const red: Look = { style: 'underline', colour: 'red' };
  it('a mark in another look on a place she has restyles it, and the outcome keeps the old look for the Undo', () => {
    const j = judge([mark(1, a, null, red)], [here('v1:aa')], [stored('h-a', a, 'v1:aa')], 300);
    expect(j).toEqual([{ n: 1, already: 'h-a', restyle: { to: red, was: YELLOW } }]);
    expect(outcomeOf(j, new Map())).toEqual([{ n: 1, id: 'h-a', already: true, reason: null, was: YELLOW, to: red }]);
  });
  it('a mark that names no look, or only a colour, keeps the rest of the look she gave it (review M1)', () => {
    const redLine = { ...stored('h-a', a, 'v1:aa'), ...red };
    expect(judge([mark(1, a, null, YELLOW, null, null)], [here('v1:aa')], [redLine], 300)).toEqual([{ n: 1, already: 'h-a' }]);
    expect(judge([mark(1, a, null, YELLOW, null, { colour: 'blue' })], [here('v1:aa')], [redLine], 300)).toEqual([{ n: 1, already: 'h-a', restyle: { to: { style: 'underline', colour: 'blue' }, was: red } }]);
    expect(namedLook('rx', { style: 'circle' })).toBeNull();
    expect(namedLook('doctor', {})).toBeNull();
    expect(namedLook('doctor', { colour: 'ink' })).toEqual({ colour: 'ink' });
  });
  it("the app's id is kept with a new mark; an id that names another highlight is dropped", () => {
    expect(judge([mark(1, a, null, red, 'app-1')], [here('v1:aa')], [], 300, new Set())).toEqual([{ n: 1, add: { n: 1, place: a, print: 'v1:aa', label: null, replaces: null, id: 'app-1', look: red } }]);
    expect(judge([mark(1, a, null, red, 'app-1')], [here('v1:aa')], [], 300, new Set(['app-1']))).toEqual([{ n: 1, reason: 'idTaken' }]);
  });
  it('an addition that came back with no id was taken at the same moment', () => {
    const j = judge([mark(1, a, null, red, 'app-1')], [here('v1:aa')], [], 300);
    expect(outcomeOf(j, new Map())).toEqual([{ n: 1, id: null, already: false, reason: 'idTaken' }]);
  });
  it("a mark with an id or a look is another call than the same mark without; one without hashes as before", () => {
    const base = { topic: 't', version: 3, origin: { by: 'doctor' } };
    const plain = KeepHighlightsBody.parse({ ...base, marks: [{ n: 1, anchor: { block: 'b1' } }] });
    expect(bodyKey(plain)).toBe(JSON.stringify(['t', 3, 'doctor', null, [[1, placeKey(place('b1')), null]]]));
    const styled = KeepHighlightsBody.parse({ ...base, marks: [{ n: 1, anchor: { block: 'b1' }, style: 'circle' }] });
    expect(bodyKey(styled)).not.toBe(bodyKey(plain));
  });
});

describe("a call's outcome", () => {
  it('names each kept mark by its highlight, new or already there, and each dropped one by its reason', () => {
    const a = place('b1');
    const j = judge([mark(1, a), mark(2, a), mark(3, place('b2')), mark(4, place('b3'))], [here(), here(), { ok: false }, here()], [stored('h-3', place('b3'))], 300);
    expect(outcomeOf(j, new Map([[1, 'new-1']]))).toEqual([
      { n: 1, id: 'new-1', already: false, reason: null },
      { n: 2, id: 'new-1', already: true, reason: null },
      { n: 3, id: null, already: false, reason: 'place' },
      { n: 4, id: 'h-3', already: true, reason: null },
    ]);
  });
});

describe('the same call, told from another under the same id', () => {
  const turn = '0b1c9a52-6d3e-4c1f-9a45-1f2e3d4c5b6a';
  const body = (over: object = {}) => KeepHighlightsBody.parse({ topic: 't', version: 3, origin: { by: 'rx', turn }, marks: [{ n: 1, anchor: { block: 'b1', part: 'r1' }, label: ' The clue ' }, { n: 2, anchor: { block: 'b2', range: [0, 4] } }], ...over });
  it('is the same whatever order its marks came in, and however its label was spaced', () => {
    const again = body({ marks: [{ n: 2, anchor: { range: [0, 4], block: 'b2' } }, { n: 1, label: 'The clue', anchor: { part: 'r1', block: 'b1' } }] });
    expect(bodyKey(again)).toBe(bodyKey(body()));
  });
  it('is another call with another note, version, origin, place, number or label', () => {
    const others = [body({ topic: 'u' }), body({ version: 4 }), body({ origin: { by: 'doctor' } }), body({ marks: [{ n: 1, anchor: { block: 'b1', part: 'r2' }, label: 'The clue' }, { n: 2, anchor: { block: 'b2', range: [0, 4] } }] }), body({ marks: [{ n: 1, anchor: { block: 'b1', part: 'r1' }, label: 'The clue' }, { n: 2, anchor: { block: 'b2', range: [0, 5] } }] }), body({ marks: [{ n: 3, anchor: { block: 'b1', part: 'r1' }, label: 'The clue' }, { n: 2, anchor: { block: 'b2', range: [0, 4] } }] }), body({ marks: [{ n: 1, anchor: { block: 'b1', part: 'r1' }, label: 'Another' }, { n: 2, anchor: { block: 'b2', range: [0, 4] } }] })];
    const keys = new Set([bodyKey(body()), ...others.map(bodyKey)]);
    expect(keys.size).toBe(others.length + 1);
  });
  it("keeps Rx's line only for a mark kept from Rx, and never an empty one", () => {
    expect(labelOf({ by: 'rx', turn }, '  The clue ')).toBe('The clue');
    expect(labelOf({ by: 'rx', turn }, '   ')).toBeNull();
    expect(labelOf({ by: 'rx', turn }, undefined)).toBeNull();
    expect(labelOf({ by: 'doctor' }, 'The clue')).toBeNull();
  });
});
