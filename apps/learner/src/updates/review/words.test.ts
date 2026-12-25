import { ApiCallError } from '@skillrx/api-client';
import type { ClaimCheck } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { changedIn, checkHeading, readyToPublish, standingOf, tickedIn, tickOf, whyNot } from './words';

const claim = (id: string, state: ClaimCheck['state']): ClaimCheck => ({ id, state, text: 'A claim', why: '', quote: null, url: null, sourceName: 'WHO' });
const none = new Set<string>();

describe('what stops an update from going out', () => {
  it('a claim with no original stops it whatever was ticked', () => {
    const c = [claim('a', 'supported'), claim('b', 'unsourced')];
    expect(checkHeading(c, none, 'done').title).toBe('1 claim needs the original text');
    expect(readyToPublish(c, new Set(['b']), 'done')).toBe(false);
  });
  it('a claim the check was unsure of waits for the doctor’s tick', () => {
    const c = [claim('a', 'look'), claim('b', 'look')];
    expect(checkHeading(c, new Set(['a']), 'done').title).toBe('Read 1 claim in the original');
    expect(readyToPublish(c, new Set(['a']), 'done')).toBe(false);
    expect(readyToPublish(c, new Set(['a', 'b']), 'done')).toBe(true);
  });
  it('says when nothing does', () => expect(checkHeading([claim('a', 'supported')], none, 'done').title).toBe('Every claim is in the original'));
  it('never says all is well while the second reading is out, or was not made', () => {
    const c = [claim('a', 'supported')];
    expect(checkHeading(c, none, 'running').title).toBe('The second reading is under way');
    expect(readyToPublish(c, none, 'running')).toBe(false);
    expect(checkHeading([...c, claim('second-reading', 'look')], none, 'missing').body).toContain('could not be made');
    const ticked = checkHeading([...c, claim('second-reading', 'look')], new Set(['second-reading']), 'missing');
    expect(`${ticked.title} ${ticked.body}`).not.toContain('found nothing');
  });
});

describe('where an update stands', () => {
  const base = { id: 'x', slug: 's', title: 't', specialties: [], sourceName: 'WHO', publishedOn: '2026-12-11', origin: 'engine' as const, draft: null, live: null, withdrawn: null };
  const draft = { state: 'ready' as const, sentBackFor: null, look: 0, unsourced: 2, secondReading: 'done' as const, updatedAt: '2026-12-25T06:00:00.000Z' };
  it('in one line', () => {
    expect(standingOf({ ...base, draft })).toBe('2 claims need the original');
    expect(standingOf({ ...base, draft: { ...draft, secondReading: 'running' } })).toBe('The second reading is under way');
    expect(standingOf({ ...base, draft: { ...draft, state: 'sentBack', sentBackFor: 'Say who it is not for' } })).toBe('Sent back: Say who it is not for');
    expect(standingOf({ ...base, live: { version: 1, checkedBy: 'A. Rao, MD', checkedAt: '2026-12-25T06:00:00.000Z' } })).toBe('Checked by A. Rao, MD, 25 Dec 2026');
  });
  it('a refusal is the server’s own sentence; anything else says nothing changed', () => {
    expect(whyNot(new ApiCallError('CONFLICT', 'The draft changed.', 409, null))).toBe('The draft changed.');
    expect(whyNot(new Error('x'))).toContain('Nothing changed');
  });
});

describe('words put right by the doctor', () => {
  it('sends only the places that changed', () => {
    const places = [{ at: 'title', where: 'Title', words: 'Give it slowly', max: 110 }, { at: 'b1', where: 'Text', words: 'Two litres', max: 700 }];
    expect(changedIn(places, { title: ' Give it  slowly ', b1: 'One litre\n' })).toEqual([{ at: 'b1', words: 'One litre' }]);
    expect(changedIn(places, { b1: '  ' })).toEqual([{ at: 'b1', words: '' }]); // told to the doctor, never dropped unsaid
  });
  it('keeps a tick only for the same doubt about the same words, and one about the whole draft only for that draft', () => {
    const was = ['a', 'b', 'c', 'second-reading', 'number-5'].map((id) => claim(id, 'look'));
    const ticks = new Set(was.filter((c) => c.id !== 'c').map((c) => tickOf(c, 'one')));
    const now = was.map((c) => (c.id === 'b' ? { ...c, text: 'Another claim' } : c));
    expect([...tickedIn(ticks, was, 'one')]).toEqual(['a', 'b', 'second-reading', 'number-5']);
    expect([...tickedIn(ticks, now, 'two')]).toEqual(['a']);
  });
});
