import type { ListenManifest } from '@skillrx/contracts';
import { describe, expect, it, vi } from 'vitest';
import { beatMode } from '../../meter/beat';
import { checkClip, checkIds, phraseClip } from './clips';
import { checkLine, nextStep, type CheckStep } from './checkFlow';
import { heardOption } from './heard';
import { tracksOf } from './plan';
import type { AudioEvents } from './player/port';
import { isNoteEnd, placeDue, resumeAt } from './resume';
import { createSayer } from './sayer';
import { listenStopIndex, pastStop, warningDue } from './stop';

const sec = (id: string, sentences: [string, string, number, number][], check?: string): ListenManifest['sections'][number] => ({
  id,
  title: `T ${id}`,
  ready: { standard: true },
  durationMs: { standard: 10_000 },
  audio: { standard: { path: `/f/${id || 'open'}.mp3`, bytes: 1 } },
  sentences: sentences.map(([sid, block, s, e]) => ({ id: sid, block, at: { standard: [s, e] as [number, number] } })),
  cues: check ? [{ kind: 'check', block: check, questionId: check, keys: { '1': 'A', '2': 'B' }, at: { standard: 9000 }, clip: { standard: { path: `/q/${check}.mp3`, bytes: 1, segments: { stem: [0, 3000], 'confirm.B': [3000, 4000] } } } }] : [],
});
const M: ListenManifest = {
  slug: 'fuo',
  version: 1,
  scriptVersion: 'v',
  voices: [{ voice: 'standard', state: 'ready', ready: 2, total: 2 }],
  default: 'standard',
  phrases: { standard: { path: '/f/phrases.mp3', bytes: 1, segments: { fiveLeft: [0, 2000], limit: [2000, 4000] } } },
  sections: [sec('', [['a:1', 'a', 0, 4000], ['b:1', 'b', 4000, 9000]]), sec('h', [['h:1', 'h', 0, 1000], ['p:1', 'p', 1500, 6000], ['r:1', 'r', 6000, 9000]], 'q')],
};
const tracks = tracksOf(M, 'standard');
const IDS = ['a', 'b', 'h', 'p', 'q', 'r'];

describe('listen place and resume', () => {
  it('resumes at the stored sentence, or its section’s first, and refuses a section not recorded', () => {
    expect(resumeAt(tracks, 'h', 'p:1')).toEqual({ track: 1, ms: 1500 });
    expect(resumeAt(tracks, 'h', 'removed:1')).toEqual({ track: 1, ms: 0 });
    expect(resumeAt(tracks, 'x', null)).toBeNull();
  });
  it('saves at a section change and about every 30 s, not at every sentence', () => {
    const a = { sectionId: '', sentenceId: 'a:1', voice: 'standard' as const };
    expect(placeDue(null, a, 0)).toBe(true);
    expect(placeDue(a, { ...a, sentenceId: 'b:1' }, 5000)).toBe(false);
    expect(placeDue(a, { ...a, sentenceId: 'b:1' }, 30_000)).toBe(true);
    expect(placeDue(a, { ...a, sectionId: 'h', sentenceId: 'h:1' }, 10)).toBe(true);
  });
  it('knows the note’s last sentence', () => {
    expect(isNoteEnd(M, 'standard', { sectionId: 'h', sentenceId: 'r:1', voice: 'standard' })).toBe(true);
    expect(isNoteEnd(M, 'standard', { sectionId: 'h', sentenceId: 'p:1', voice: 'standard' })).toBe(false);
  });
});

describe('clips', () => {
  it('finds a phrase and a check’s segments, and nothing where none is recorded', () => {
    expect(phraseClip(M, 'standard', 'limit')).toEqual({ path: '/f/phrases.mp3', span: [2000, 4000] });
    expect(phraseClip(M, 'standard', 'right')).toBeNull();
    expect(phraseClip(M, 'teacher', 'limit')).toBeNull();
    expect(checkClip(M, 'standard', 'q', 'confirm.B')).toEqual({ path: '/q/q.mp3', span: [3000, 4000] });
    expect(checkClip(M, 'standard', 'nope', 'stem')).toBeNull();
    expect(checkIds(M)).toEqual(['q']);
  });
  it('says a span on a second player and resolves at its end, or at once when the file fails', async () => {
    let ev: AudioEvents | null = null;
    const log: string[] = [];
    const sayer = createSayer(
      (e) => {
        ev = e;
        return { load: (u, at) => log.push(`load ${u} @${at}`), prime: () => {}, play: () => {}, pause: () => log.push('pause'), seek: () => {}, setRate: () => {}, release: () => {} };
      },
      async (p) => `https://api${p}`,
    );
    const done = vi.fn();
    void sayer.say({ path: '/f/phrases.mp3', span: [2000, 4000] }, 1).then(done);
    await new Promise((r) => setTimeout(r, 0));
    expect(log).toEqual(['load https://api/f/phrases.mp3 @2']);
    ev!.time(3);
    await new Promise((r) => setTimeout(r, 0));
    expect(done).not.toHaveBeenCalled();
    ev!.time(4);
    await new Promise((r) => setTimeout(r, 0));
    expect(done).toHaveBeenCalled();
    const failed = vi.fn();
    void sayer.say({ path: '/x', span: [0, 1000] }, 1).then(failed);
    await new Promise((r) => setTimeout(r, 0));
    ev!.failed();
    await new Promise((r) => setTimeout(r, 0));
    expect(failed).toHaveBeenCalled();
  });

  it('stops a clip when the app is left, and says none while away', async () => {
    const log: string[] = [];
    const sayer = createSayer(
      () => ({ load: () => log.push('load'), prime: () => {}, play: () => {}, pause: () => log.push('pause'), seek: () => {}, setRate: () => {}, release: () => {} }),
      async (p) => p,
    );
    const done = vi.fn();
    void sayer.say({ path: '/x', span: [0, 1000] }, 1).then(done);
    await new Promise((r) => setTimeout(r, 0));
    sayer.setAway(true);
    await new Promise((r) => setTimeout(r, 0));
    expect(done).toHaveBeenCalled();
    await sayer.say({ path: '/x', span: [0, 1000] }, 1);
    expect(log).toEqual(['load', 'pause']);
    sayer.setAway(false);
    void sayer.say({ path: '/x', span: [0, 1000] }, 1);
    await new Promise((r) => setTimeout(r, 0));
    expect(log).toEqual(['load', 'pause', 'load']);
    sayer.release();
  });
});

describe('the meter while listening', () => {
  it('sends listen beats while the voice plays, with no idle rule, and nothing exempt or at the limit', () => {
    expect(beatMode('free', true, false, 10 * 60_000)).toBe('listen');
    expect(beatMode('free', false, true, 1000)).toBe('read');
    expect(beatMode('free', false, true, 3 * 60_000)).toBeNull();
    expect(beatMode('limit', true, true, 0)).toBeNull();
    expect(beatMode('unlimited', true, true, 0)).toBeNull();
  });
  it('stops at the block end by default, at the section end with the section rule', () => {
    const lim = (stopBlockId: string | null, listenStop: 'block' | 'section') => ({ state: 'limit' as const, stopBlockId, listenStop });
    expect(listenStopIndex(IDS, null, null, tracks)).toBeNull();
    expect(listenStopIndex(IDS, { state: 'free', stopBlockId: null, listenStop: 'block' }, 'r', tracks)).toBeNull();
    expect(listenStopIndex(IDS, lim('p', 'block'), null, tracks)).toBe(3);
    expect(listenStopIndex(IDS, lim('p', 'block'), 'q', tracks)).toBe(4);
    expect(listenStopIndex(IDS, lim('p', 'section'), null, tracks)).toBe(5);
    expect(listenStopIndex(IDS, lim(null, 'section'), null, tracks)).toBe(-1);
    // The server's rule (review M4): the section end of the stop block only, never of the furthest block.
    expect(listenStopIndex(IDS, lim('a', 'section'), 'h', tracks)).toBe(2);
    expect(listenStopIndex(IDS, lim('a', 'block'), 'h', tracks)).toBe(2);
    expect(pastStop(IDS, 'r', 3)).toBe(true);
    expect(pastStop(IDS, 'p', 3)).toBe(false);
  });
  it('warns once a reading day, when the last minutes have started', () => {
    const m = { state: 'lastFive' as const, warnInSeconds: 0 };
    expect(warningDue(m, null, 'd1')).toBe(true);
    expect(warningDue(m, 'd1', 'd1')).toBe(false);
    expect(warningDue({ ...m, warnInSeconds: 40 }, null, 'd1')).toBe(false);
    expect(warningDue({ state: 'limit', warnInSeconds: 0 }, null, 'd1')).toBe(false);
  });
});

describe('spoken checks', () => {
  const options = [
    { key: 'A' as const, text: 'Order a PET-CT today' },
    { key: 'B' as const, text: 'Stop the antibiotic, re-culture after a washout' },
    { key: 'C' as const, text: 'Add vancomycin' },
  ];
  const keys = { '1': 'A', '2': 'B', '3': 'C' } as const;
  it('hears a number, a letter or the option’s words, and nothing when unclear', () => {
    expect(heardOption('two', keys, options)).toBe('B');
    expect(heardOption('option 3', keys, options)).toBe('C');
    expect(heardOption('B', keys, options)).toBe('B');
    expect(heardOption('add vancomycin', keys, options)).toBe('C');
    expect(heardOption('stop the antibiotic', keys, options)).toBe('B');
    expect(heardOption('five', keys, options)).toBeNull();
    expect(heardOption('hmm', keys, options)).toBeNull();
  });
  it('asks, says back, confirms; gives up after two misses; falls back to a tap', () => {
    let s: CheckStep = { step: 'asking' };
    expect(nextStep(s, { type: 'asked', canHear: false })).toEqual({ step: 'tap', denied: false });
    s = nextStep(s, { type: 'asked', canHear: true });
    s = nextStep(s, { type: 'heard', key: 'B' });
    expect(s).toEqual({ step: 'confirm', key: 'B', tries: 0 });
    expect(nextStep(s, { type: 'yes' })).toEqual({ step: 'send', key: 'B' });
    s = nextStep(s, { type: 'no' });
    expect(s).toEqual({ step: 'listening', tries: 1 });
    expect(nextStep(s, { type: 'heard', key: null })).toEqual({ step: 'gaveUp' });
    expect(nextStep({ step: 'listening', tries: 0 }, { type: 'heard', key: null })).toEqual({ step: 'missed', tries: 1 });
    expect(nextStep({ step: 'listening', tries: 0 }, { type: 'denied' })).toEqual({ step: 'tap', denied: true });
    expect(checkLine({ step: 'tap', denied: false }, () => '', 'A to D')).toBe('Tap your answer. I’ll wait.');
    expect(checkLine({ step: 'confirm', key: 'B', tries: 0 }, (k) => `${k}, colonoscopy?`, '')).toBe('“B, colonoscopy?”');
  });
});
