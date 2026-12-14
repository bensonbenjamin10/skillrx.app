import type { ListenManifest } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { lineIn } from './line';
import { checkCrossed, doneShare, leftLabel, leftMs, pickVoice, sentenceAt, skip, startTrack, tracksOf, type Track } from './plan';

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
    expect(tracks[1]!.checks).toEqual([{ at: 19_500, block: 'q1' }]);
  });
});

describe('the door: start from the section in view', () => {
  const ids = ['b0', 'h1', 'x1', 'h2', 'p1', 'q1'];
  it('starts at the section holding the block in view', () => {
    expect(startTrack(tracks, ids, 'p1')).toBe(1);
    expect(startTrack(tracks, ids, 'b0')).toBe(0);
  });
  it('starts at the last recorded section before it when that section is not recorded yet', () => {
    expect(startTrack(tracks, ids, 'x1')).toBe(0);
  });
  it('starts at the start with nothing in view, and says so when there is nothing to play', () => {
    expect(startTrack(tracks, ids, null)).toBe(0);
    expect(startTrack([], ids, 'p1')).toBe(-1);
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
      { id: 'a', title: 'a', path: 'a', duration: 10_000, sentences: [], checks: [] },
      { id: 'b', title: 'b', path: 'b', duration: 4000, sentences: [], checks: [] },
      { id: 'c', title: 'c', path: 'c', duration: 30_000, sentences: [], checks: [] },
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

describe('checks', () => {
  it('stops once at a check the player passed between two ticks', () => {
    const t = tracks[1]!;
    expect(checkCrossed(t, 19_000, 19_600)).toEqual({ at: 19_500, block: 'q1' });
    expect(checkCrossed(t, 19_500, 19_900)).toBeNull();
    expect(checkCrossed(t, 19_600, 19_000)).toBeNull();
  });
});
