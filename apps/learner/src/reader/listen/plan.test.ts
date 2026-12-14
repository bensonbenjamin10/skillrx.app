import type { ListenManifest } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { lineIn } from './line';
import { doneShare, holdAt, leftLabel, leftMs, nextHold, pickVoice, revealAhead, sentenceAt, skip, startAt, tracksOf, type Track } from './plan';

const section = (id: string, ready: boolean, dur: number, sentences: [string, string, number, number, [number, number]?][], checks: [string, number][] = []): ListenManifest['sections'][number] => ({
  id,
  title: `Title ${id || 'opening'}`,
  ready: { standard: ready },
  durationMs: ready ? { standard: dur } : {},
  audio: ready ? { standard: { path: `/media/listen/${id || 'open'}.mp3`, bytes: 100 } } : {},
  sentences: sentences.map(([sid, block, s, e, range]) => ({ id: sid, block, ...(range ? { range } : {}), at: ready ? { standard: [s, e] as [number, number] } : {} })),
  cues: checks.map(([block, at]) => ({ kind: 'check' as const, block, questionId: block, keys: { '1': 'A' as const }, at: ready ? { standard: at } : {} })),
});

const manifest = (sections: ListenManifest['sections'], state: 'ready' | 'partial' | 'recording' | 'unavailable' = 'ready'): ListenManifest => ({
  slug: 'fuo',
  version: 1,
  scriptVersion: 'v1',
  voices: [
    { voice: 'standard', state, ready: 1, total: 1 },
    { voice: 'teacher', state: 'none', ready: 0, total: 0 },
  ],
  default: 'standard',
  phrases: {},
  sections,
});

const M = manifest([
  section('', true, 10_000, [['b0:1', 'b0', 0, 4000, [0, 20]], ['b0:2', 'b0', 4500, 9000, [21, 40]]]),
  section('h1', false, 0, [['h1:1', 'h1', 0, 0]]),
  section('h2', true, 20_000, [['h2:1', 'h2', 0, 2000], ['p1:1', 'p1', 2500, 19_000]], [['q1', 19_500]]),
]);
const tracks = tracksOf(M, 'standard');

describe('voices and tracks', () => {
  it('plays the default voice when something is recorded in it, and says why there is none otherwise', () => {
    expect(pickVoice(M)).toEqual({ voice: 'standard' });
    expect(pickVoice(manifest([], 'partial'))).toEqual({ voice: 'standard' });
    expect(pickVoice(manifest([], 'recording'))).toEqual({ voice: null, why: 'recording' });
    expect(pickVoice(manifest([], 'unavailable'))).toEqual({ voice: null, why: 'unavailable' });
  });

  it('passes over a section not recorded yet, and keeps times, ranges and checks', () => {
    expect(tracks.map((t) => t.id)).toEqual(['', 'h2']);
    expect(tracks[0]!.sentences[1]).toMatchObject({ id: 'b0:2', block: 'b0', range: [21, 40], start: 4500, end: 9000 });
    expect(tracks[1]!.holds).toEqual([{ kind: 'check', at: 19_500, end: 19_500, block: 'q1', question: 'q1' }]);
  });
});

describe('the door: start from the block in view (review U2, L1)', () => {
  const ids = ['b0', 'h1', 'x1', 'h2', 'p1', 'q1'];
  it('starts at the first sentence of the block in view, never at its section’s start', () => {
    expect(startAt(tracks, ids, 'p1')).toEqual({ track: 1, ms: 2500 });
    expect(startAt(tracks, ids, 'h2')).toEqual({ track: 1, ms: 0 });
    expect(startAt(tracks, ids, 'b0')).toEqual({ track: 0, ms: 0 });
  });
  it('passes on to the next recorded section when the one in view is not recorded yet, never back', () => {
    expect(startAt(tracks, ids, 'x1')).toEqual({ track: 1, ms: 0 });
  });
  it('starts at the start with nothing in view, and says so when nothing is recorded from here on', () => {
    expect(startAt(tracks, ids, null)).toEqual({ track: 0, ms: 0 });
    expect(startAt(tracks, ids, 'q1')).toBeNull();
    expect(startAt([], ids, 'p1')).toBeNull();
  });
});

describe('the reading line', () => {
  const s = tracks[0]!.sentences;
  it('is the last sentence started, and holds through the pause after it', () => {
    expect(sentenceAt(s, 0)?.id).toBe('b0:1');
    expect(sentenceAt(s, 4200)?.id).toBe('b0:1');
    expect(sentenceAt(s, 4500)?.id).toBe('b0:2');
    expect(sentenceAt(s, 99_999)?.id).toBe('b0:2');
    expect(sentenceAt([], 10)).toBeNull();
  });

  it('tints a range in its own part, a whole part, or a whole block', () => {
    expect(lineIn({ block: 'b', range: [3, 9] }, { block: 'b' })).toEqual([3, 9]);
    expect(lineIn({ block: 'b', range: [3, 9] }, { block: 'b', part: 'r1' })).toBeNull();
    expect(lineIn({ block: 'b' }, { block: 'b', part: 'r1', cell: 2 })).toBe('all');
    // A case's reveal shares its step's part with the prompt: only the reveal's own runs take it (review L8).
    expect(lineIn({ block: 'c', part: 's1', reveal: true }, { block: 'c', part: 's1' })).toBeNull();
    expect(lineIn({ block: 'c', part: 's1', reveal: true }, { block: 'c', part: 's1' }, true)).toBe('all');
    expect(lineIn({ block: 'c', part: 's1' }, { block: 'c', part: 's1' }, true)).toBeNull();
    expect(lineIn({ block: 'b', part: 'r1' }, { block: 'b', part: 'r1', cell: 0 })).toBe('all');
    expect(lineIn({ block: 'b', part: 'r1' }, { block: 'b', part: 'r2', cell: 0 })).toBeNull();
    expect(lineIn({ block: 'b', part: 'r1', cell: 1, range: [0, 4] }, { block: 'b', part: 'r1', cell: 1 })).toEqual([0, 4]);
    expect(lineIn({ block: 'b', part: 'r1', cell: 1 }, { block: 'b', part: 'r1', cell: 0 })).toBeNull();
    expect(lineIn(null, { block: 'b' })).toBeNull();
    expect(lineIn({ block: 'c' }, { block: 'b' })).toBeNull();
  });
});

describe('±15 s across section ends', () => {
  it('goes back into the section before, and on into the next', () => {
    expect(skip(tracks, { track: 1, ms: 5000 }, -15_000)).toEqual({ track: 0, ms: 0 });
    expect(skip(tracks, { track: 1, ms: 12_000 }, -15_000)).toEqual({ track: 0, ms: 7000 });
    expect(skip(tracks, { track: 0, ms: 8000 }, 15_000)).toEqual({ track: 1, ms: 13_000 });
    expect(skip(tracks, { track: 1, ms: 10_000 }, -5000)).toEqual({ track: 1, ms: 5000 });
  });
  it('stops at the note’s start and at its end', () => {
    expect(skip(tracks, { track: 0, ms: 3000 }, -15_000)).toEqual({ track: 0, ms: 0 });
    expect(skip(tracks, { track: 1, ms: 18_000 }, 15_000)).toEqual({ track: 1, ms: 20_000 });
  });
  it('handles one long jump over a short section', () => {
    const short: Track[] = [
      { id: 'a', title: 'a', path: 'a', duration: 10_000, sentences: [], holds: [] },
      { id: 'b', title: 'b', path: 'b', duration: 4000, sentences: [], holds: [] },
      { id: 'c', title: 'c', path: 'c', duration: 30_000, sentences: [], holds: [] },
    ];
    expect(skip(short, { track: 0, ms: 9000 }, 15_000)).toEqual({ track: 2, ms: 10_000 });
    expect(skip(short, { track: 2, ms: 2000 }, -15_000)).toEqual({ track: 0, ms: 1000 });
  });
});

describe('time left and the bar’s line', () => {
  it('counts the rest of this section and every one after, at the chosen speed', () => {
    expect(leftMs(tracks, { track: 0, ms: 4000 })).toBe(26_000);
    expect(leftLabel(6 * 60_000, 1)).toBe('6 min left');
    expect(leftLabel(6 * 60_000, 1.25)).toBe('5 min left');
    expect(leftLabel(1000, 2)).toBe('1 min left');
    expect(leftLabel(0, 1)).toBe('0 min left');
    expect(doneShare(tracks, { track: 1, ms: 5000 })).toBeCloseTo(0.5);
  });
});

describe('holds: checks, and case reveals before the doctor’s turn (review H2)', () => {
  const C = manifest([
    {
      ...section('c', true, 30_000, [['c:1', 'c', 0, 5000], ['c#s1:1', 'c', 6000, 9000], ['c#s1:2', 'c', 10_000, 14_000], ['c#s2:2', 'c', 20_000, 25_000]]),
      sentences: [
        { id: 'c:1', block: 'c', at: { standard: [0, 5000] } },
        { id: 'c#s1:1', block: 'c', part: 's1', at: { standard: [6000, 9000] } },
        { id: 'c#s1:2', block: 'c', part: 's1', reveals: 'q1', at: { standard: [10_000, 14_000] } },
        { id: 'c#s2:2', block: 'c', part: 's2', reveal: true, at: { standard: [20_000, 25_000] } },
      ],
      cues: [{ kind: 'check', block: 'q1', questionId: 'q1', keys: { '1': 'A' }, at: { standard: 9500 } }],
    },
  ]);
  const [t] = tracksOf(C, 'standard') as [Track];
  const open = () => true;
  it('carries a check, a reveal that waits for its question, and a reveal that waits for a tap', () => {
    expect(t.holds).toEqual([
      { kind: 'check', at: 9500, end: 9500, block: 'q1', question: 'q1' },
      { kind: 'reveal', at: 10_000, end: 14_000, block: 'c', question: 'q1' },
      { kind: 'reveal', at: 20_000, end: 25_000, block: 'c' },
    ]);
    expect(t.sentences.find((x) => x.id === 'c#s1:2')).toMatchObject({ part: 's1', reveal: true });
  });
  it('finds the next open hold, and skips those let go', () => {
    expect(nextHold(t, 9600, open)?.at).toBe(10_000);
    expect(nextHold(t, 9600, (h) => h.at !== 10_000)?.at).toBe(20_000);
  });
  it('stops a forward skip at an open reveal, a moment before it, across section ends too', () => {
    expect(revealAhead([t], { track: 0, ms: 2000 }, { track: 0, ms: 17_000 }, open)).toEqual({ track: 0, ms: 9999 });
    expect(revealAhead([t], { track: 0, ms: 9999 }, { track: 0, ms: 24_999 }, open)).toEqual({ track: 0, ms: 9999 });
    expect(revealAhead([t], { track: 0, ms: 2000 }, { track: 0, ms: 9000 }, open)).toBeNull();
  });
  it('lands at the reveal’s start when a skip back lands inside an open one', () => {
    expect(holdAt(t, 12_000, open)?.at).toBe(10_000);
    expect(holdAt(t, 15_000, open)).toBeNull();
    expect(holdAt(t, 12_000, () => false)).toBeNull();
  });
});
