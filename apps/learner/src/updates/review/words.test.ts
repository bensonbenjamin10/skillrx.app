import { ApiCallError } from '@skillrx/api-client';
import type { ClaimCheck } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { checkHeading, readyToPublish, standingOf, whyNot } from './words';

const claim = (id: string, state: ClaimCheck['state']): ClaimCheck => ({ id, state, text: 'A claim', why: '', quote: null, url: null, sourceName: 'WHO' });
const none = new Set<string>();

describe('what stops an update from going out', () => {
  it('a claim with no original stops it whatever was ticked', () => {
    const c = [claim('a', 'supported'), claim('b', 'unsourced')];
    expect(checkHeading(c, none).title).toBe('1 claim needs the original text');
    expect(readyToPublish(c, new Set(['b']))).toBe(false);
  });
  it('a claim the check was unsure of waits for the doctor’s tick', () => {
    const c = [claim('a', 'look'), claim('b', 'look')];
    expect(checkHeading(c, new Set(['a'])).title).toBe('Read 1 claim in the original');
    expect(readyToPublish(c, new Set(['a']))).toBe(false);
    expect(readyToPublish(c, new Set(['a', 'b']))).toBe(true);
  });
  it('says when nothing does', () => expect(checkHeading([claim('a', 'supported')], none).title).toBe('Every claim is in the original'));
});

describe('where an update stands', () => {
  const base = { id: 'x', slug: 's', title: 't', specialties: [], sourceName: 'WHO', publishedOn: '2026-12-11', origin: 'engine' as const, draft: null, live: null, withdrawn: null };
  const draft = { state: 'ready' as const, sentBackFor: null, look: 0, unsourced: 2, updatedAt: '2026-12-25T06:00:00.000Z' };
  it('in one line', () => {
    expect(standingOf({ ...base, draft })).toBe('2 claims need the original');
    expect(standingOf({ ...base, draft: { ...draft, state: 'sentBack', sentBackFor: 'Say who it is not for' } })).toBe('Sent back: Say who it is not for');
    expect(standingOf({ ...base, live: { version: 1, checkedBy: 'A. Rao, MD', checkedAt: '2026-12-25T06:00:00.000Z' } })).toBe('Checked by A. Rao, MD, 25 Dec 2026');
  });
  it('a refusal is the server’s own sentence; anything else says nothing changed', () => {
    expect(whyNot(new ApiCallError('CONFLICT', 'The draft changed.', 409, null))).toBe('The draft changed.');
    expect(whyNot(new Error('x'))).toContain('Nothing changed');
  });
});
