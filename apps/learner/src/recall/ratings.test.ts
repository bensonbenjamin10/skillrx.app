import { describe, expect, it } from 'vitest';
import { KEPT_BYTES, KEPT_CAP, parseKept, serializeKept, withKept, withoutKept, type KeptRating } from './ratings';

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const k = (n: number, session = 1): KeptRating => ({ sessionId: id(session), cardId: id(100 + n), rating: n % 2 ? 'forgot' : 'gotIt', answerId: id(500 + n) });
const doctor = 'doctor-1';

describe('recall ratings kept on the device', () => {
  it('round-trips in order for the same doctor, across sessions; another doctor’s or a broken value is nothing', () => {
    const items = [k(1), k(2, 2), k(3)];
    const raw = serializeKept(doctor, items);
    expect(parseKept(raw, doctor)).toEqual(items);
    expect(parseKept(raw, 'doctor-2')).toEqual([]);
    expect(parseKept('{nope', doctor)).toEqual([]);
    expect(parseKept(JSON.stringify({ doctorId: doctor, sessions: [id(1)], items: [[0, 'x', 'g', id(9)], [0, id(2), 'constructor', id(3)], [5, id(2), 'g', id(3)]] }), doctor)).toEqual([]);
  });
  it('once per answer id, newest last, capped by count and bytes (a whole day’s recall fits)', () => {
    let q: KeptRating[] = [];
    for (let n = 0; n < 30; n++) q = withKept(q, k(n));
    expect(q.length).toBeLessThanOrEqual(KEPT_CAP);
    expect(q.length).toBeGreaterThanOrEqual(16); // 8 cards and their two second asks
    expect(q.at(-1)).toEqual(k(29));
    expect(serializeKept(doctor, q).length).toBeLessThanOrEqual(KEPT_BYTES);
    expect(withKept(q, k(29))).toHaveLength(q.length);
    expect(withoutKept(q, k(29).answerId)).not.toContainEqual(k(29));
  });
});
