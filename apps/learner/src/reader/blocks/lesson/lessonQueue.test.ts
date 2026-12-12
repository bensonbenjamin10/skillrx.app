import { describe, expect, it } from 'vitest';
import { parseUnsent, serializeUnsent, withoutUnsent, withUnsent, type UnsentRun } from './lessonQueue';

const r = (at: string, blockId = 'b'): UnsentRun => ({ slug: 's', blockId, stepId: 'x', outcomes: { x: 'shown' }, finished: false, at });

describe('lesson runs waiting to sync', () => {
  it('keeps one run per lesson, the newest, and only for its doctor', () => {
    const q = withUnsent(withUnsent(withUnsent([], r('1')), r('2')), r('1', 'c'));
    expect(q.map((x) => [x.blockId, x.at])).toEqual([
      ['b', '2'],
      ['c', '1'],
    ]);
    expect(parseUnsent(serializeUnsent('d1', q), 'd1')).toEqual(q);
    expect(parseUnsent(serializeUnsent('d1', q), 'd2')).toEqual([]);
    expect(parseUnsent('not json', 'd1')).toEqual([]);
    expect(parseUnsent(JSON.stringify({ doctorId: 'd1', runs: [{ ...r('1'), outcomes: { x: 'perfect' } }] }), 'd1')).toEqual([]);
  });
  it('a confirmed save is removed, unless a newer change replaced it', () => {
    expect(withoutUnsent([r('2')], r('2'))).toEqual([]);
    expect(withoutUnsent([r('3')], r('2'))).toEqual([r('3')]);
  });
});
