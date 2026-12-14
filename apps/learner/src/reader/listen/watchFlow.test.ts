import type { AddWatchLaterResponse, WatchLaterItem } from '@skillrx/contracts';
import { ApiCallError } from '@skillrx/api-client';
import { describe, expect, it } from 'vitest';
import type { MediaCue } from './media';
import type { Track } from './plan';
import { listenOpenAt } from './resume';
import { addFailure, addShown, dueAtStop, into, phraseNow, sendAgain, type OwedAdd } from './watchFlow';

// R1-163 review fixes: code H1, M1, M3, M4, L7; UX U1, U2, U3 (useWatchLater's rules, pure).

const item = (x: Partial<WatchLaterItem> = {}): WatchLaterItem => ({ blockId: 'vid', kind: 'video', title: 'V', durationSec: 68, source: 'listen', state: 'waiting', gone: false, version: 1, addedAt: '2026-12-14T08:00:00.000Z', watchedAt: null, ...x });
const res = (added: boolean, x: Partial<WatchLaterItem> = {}): AddWatchLaterResponse => ({ item: item(x), added });
const vid: MediaCue = { block: 'vid', media: 'video', durationSec: 68 };
const les: MediaCue = { block: 'les', media: 'lesson', durationSec: 360 };

describe('an add’s answer (H1)', () => {
  it('shows the caption and Undo only when this add put it in her list', () => {
    expect(addShown(res(true))).toBe(true);
    // Already waiting from an earlier visit: nothing changed, so no caption and no Undo that would do nothing.
    expect(addShown(res(false))).toBe(false);
    expect(addShown(res(false, { state: 'undone' }))).toBe(false);
    expect(addShown(res(true, { state: 'watched' }))).toBe(false);
  });
});

describe('a failed add (M1) and Undo (M4)', () => {
  const err = (code: string, status: number) => new ApiCallError(code as never, 'x', status, null);
  it('keeps one that may go through later, says why at the limit, and lets a lasting refusal go', () => {
    expect(addFailure(err('NETWORK', 0))).toBe('again');
    expect(addFailure(err('TIMEOUT', 0))).toBe('again');
    expect(addFailure(err('INTERNAL', 503))).toBe('again');
    expect(addFailure(new Error('offline'))).toBe('again');
    expect(addFailure(err('WATCH_LATER_LIMIT', 409))).toBe('full');
    expect(addFailure(err('NOT_FOUND', 404))).toBe('drop');
  });
  it('sends kept adds again with their own id, not one already on its way', () => {
    const owed = new Map<string, OwedAdd>([
      ['vid', { cue: vid, id: 'id-1' }],
      ['les', { cue: les, id: 'id-2' }],
    ]);
    expect(sendAgain(owed, new Set(['les']))).toEqual([{ cue: vid, id: 'id-1' }]);
    expect(sendAgain(owed, new Set())).toHaveLength(2);
  });
});

describe('Rx’s phrase at a sentence’s start (M3, U3)', () => {
  it('is said only while the voice plays, holds nothing and Rx is not already talking', () => {
    expect(phraseNow({ phase: 'playing', held: null }, false)).toBe(true);
    expect(phraseNow({ phase: 'paused', held: null }, false)).toBe(false);
    expect(phraseNow({ phase: 'playing', held: { kind: 'check' } }, false)).toBe(false);
    expect(phraseNow({ phase: 'playing', held: null }, true)).toBe(false);
  });
  it('goes back to the start of the sentence it would have cut', () => {
    expect(into({ start: 12_220 }, 12_420)).toBe(200);
    expect(into({ start: 12_220 }, 12_000)).toBe(0);
  });
});

describe('due when she stops (U2)', () => {
  const s = (id: string, block: string, start: number, end: number) => ({ id, block, start, end });
  const tracks = [{ id: 's3', title: 'Work-up', path: '', duration: 30_000, holds: [], sentences: [s('p:1', 'p', 0, 9000), s('les:L1', 'les', 9000, 17_000), s('q:1', 'q', 17_200, 20_000)] }] as Track[];
  it('adds the lesson whose line was said to its end, not one cut part way, nor twice', () => {
    expect(dueAtStop([les], tracks, { track: 0, ms: 16_900 }, 'les', new Set())).toEqual(les);
    expect(dueAtStop([les], tracks, { track: 0, ms: 12_000 }, 'les', new Set())).toBeNull();
    expect(dueAtStop([les], tracks, { track: 0, ms: 16_900 }, 'les', new Set(['les']))).toBeNull();
    expect(dueAtStop([les], tracks, { track: 0, ms: 5000 }, 'p', new Set())).toBeNull();
  });
});

describe('the note opened from Today (U1, M2)', () => {
  const ids = ['h1', 'p1', 'h2', 'b-c-1', 'p2'];
  it('opens at the stored sentence’s block, else its section, else the top', () => {
    expect(listenOpenAt({ sectionId: 'h2', sentenceId: 'b-c-1#i2@1:3' }, ids)).toBe('b-c-1');
    expect(listenOpenAt({ sectionId: 'h2', sentenceId: 'gone:1' }, ids)).toBe('h2');
    expect(listenOpenAt({ sectionId: 'h2', sentenceId: null }, ids)).toBe('h2');
    expect(listenOpenAt(null, ids)).toBe('h1');
    expect(listenOpenAt({ sectionId: 'x', sentenceId: null }, [])).toBeNull();
  });
});
