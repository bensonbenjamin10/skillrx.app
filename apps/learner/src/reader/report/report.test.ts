import { describe, expect, it } from 'vitest';
import { DRAFT_BYTES, parseDrafts, serializeDrafts, withDraft, withoutDraft, type ReportDraft } from './draft';
import { choicesFor, faultLine, faultOf } from './words';

const doctor = '11111111-1111-4111-8111-111111111111';
const draft = (id: string, words = 'The dose is wrong', kind: 'question' | 'block' = 'question'): ReportDraft => ({ id: '22222222-2222-4222-8222-222222222222', slug: 'infective-endocarditis', target: { kind, id }, what: 'fact', words });

describe('a report begun and not sent (R1-270)', () => {
  it('is kept once per question or place, the newest last, and let go once sent', () => {
    const all = withDraft(withDraft(withDraft([], draft('q-1')), draft('q-2')), draft('q-1', 'Changed'));
    expect(all.map((d) => d.words)).toEqual(['The dose is wrong', 'Changed']);
    expect(withoutDraft(all, draft('q-1'))).toHaveLength(1);
    // A block and a question of the same name are two places.
    expect(withoutDraft(all, draft('q-1', '', 'block'))).toHaveLength(2);
  });
  it('is not kept with nothing picked or typed', () => {
    expect(withDraft([draft('q-1')], { ...draft('q-1', ' '), what: null })).toEqual([]);
  });
  it('stays under what the device keeps, in bytes, and always keeps the newest', () => {
    const long = 'खुराक '.repeat(80).slice(0, 480);
    const all = ['q-1', 'q-2', 'q-3'].reduce<ReportDraft[]>((a, id) => withDraft(a, draft(id, long)), []);
    expect(all.at(-1)!.target.id).toBe('q-3');
    expect(new TextEncoder().encode(serializeDrafts(doctor, all)).length).toBeLessThanOrEqual(DRAFT_BYTES);
  });
  it('is read back only for the doctor who wrote it', () => {
    const raw = serializeDrafts(doctor, [draft('q-1')]);
    expect(parseDrafts(raw, doctor)).toEqual([draft('q-1')]);
    expect(parseDrafts(raw, 'someone-else')).toEqual([]);
    expect(parseDrafts('{', doctor)).toEqual([]);
  });
});

describe('what a report says', () => {
  it('only a question has a marked answer', () => {
    expect(choicesFor('question')[0]!.what).toBe('answer');
    expect(choicesFor('block').some((c) => c.what === 'answer')).toBe(false);
  });
  it('says her words are still there only when there are some', () => {
    expect(faultLine('failed', true)).toBe('That didn’t send. Your words are still here.');
    expect(faultLine('failed', false)).toBe('That didn’t send.');
    expect([faultOf('RATE_LIMITED'), faultOf('NOT_FOUND'), faultOf(null)]).toEqual(['limit', 'gone', 'failed']);
  });
});
