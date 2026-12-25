import type { ClaimCheck } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { updateDoc } from '../../../../test/fixtures/update';
import { mayPublish, maySendBack, mayWithdraw } from './lifecycle';
import type { StoredUpdate } from './model';

const claim = (id: string, state: ClaimCheck['state']): ClaimCheck => ({ id, text: id, state, why: '', quote: null, url: null, sourceName: 'WHO' });
const at = new Date('2026-12-25T00:00:00Z');
const stored = (claims: ClaimCheck[], more: Partial<StoredUpdate> = {}): StoredUpdate => ({ id: 'u', slug: 'a-b', origin: 'engine', findId: null, draft: { document: updateDoc('a-b'), hash: 'h', claims, at, sentBackFor: null }, live: null, withdrawn: null, ...more });

describe('a doctor’s sign-off', () => {
  it('goes through when every claim is supported, or read in the original by the doctor', () => {
    expect(mayPublish(stored([claim('c1', 'supported')]), 'h', []).kind).toBe('go');
    expect(mayPublish(stored([claim('c1', 'look')]), 'h', [])).toMatchObject({ kind: 'no', refusal: { code: 'VALIDATION_FAILED' } });
    expect(mayPublish(stored([claim('c1', 'look')]), 'h', ['c1']).kind).toBe('go');
  });
  it('never goes through for a claim with no original, whatever the doctor says they read', () => {
    expect(mayPublish(stored([claim('c1', 'unsourced')]), 'h', ['c1'])).toMatchObject({ kind: 'no', refusal: { code: 'VALIDATION_FAILED' } });
  });
  it('is for the words that were read: a changed or sent back draft is refused', () => {
    expect(mayPublish(stored([]), 'other', [])).toMatchObject({ kind: 'no', refusal: { code: 'CONFLICT' } });
    const back = stored([]);
    back.draft!.sentBackFor = 'Say who it is not for';
    expect(mayPublish(back, 'h', [])).toMatchObject({ kind: 'no', refusal: { code: 'CONFLICT' } });
  });
  it('sent twice, is done once', () => {
    const live = { document: updateDoc('a-b'), hash: 'h', version: 1, publishedAt: at, checkedAt: at, checkedBy: 'Dr A' };
    expect(mayPublish(stored([], { draft: null, live }), 'h', []).kind).toBe('same');
    expect(mayPublish(stored([], { draft: null, live, withdrawn: { reason: 'wrong', at } }), 'h', []).kind).toBe('no');
    expect(mayWithdraw(stored([], { live, withdrawn: { reason: 'wrong', at } })).kind).toBe('same');
    expect(mayWithdraw(stored([])).kind).toBe('no');
    expect(maySendBack(null, 'h', 'x').kind).toBe('no');
  });
});
