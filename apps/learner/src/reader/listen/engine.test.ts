import type { ListenManifest } from '@skillrx/contracts';
import { describe, expect, it, vi } from 'vitest';
import { createListenEngine, type EngineDeps } from './engine';
import type { AudioEvents } from './player/port';

type Sent = [string, string, number, number] | [string, string, number, number, { reveals?: string; reveal?: true; part?: string }];
const sec = (id: string, dur: number, sentences: Sent[], check?: [string, number]): ListenManifest['sections'][number] => ({
  id,
  title: `T ${id}`,
  ready: { standard: true },
  durationMs: { standard: dur },
  audio: { standard: { path: `/media/listen/${id || 'open'}.mp3`, bytes: 1 } },
  sentences: sentences.map(([sid, block, s, e, mark]) => ({ id: sid, block, ...(mark ?? {}), at: { standard: [s, e] as [number, number] } })),
  cues: check ? [{ kind: 'check', block: check[0], questionId: check[0], keys: { '1': 'A' }, at: { standard: check[1] } }] : [],
});

const MANIFEST: ListenManifest = {
  slug: 'fuo',
  version: 1,
  scriptVersion: 'v',
  voices: [{ voice: 'standard', state: 'ready', ready: 2, total: 2 }],
  default: 'standard',
  phrases: {},
  sections: [sec('', 5000, [['a:1', 'a', 0, 4000]]), sec('h', 8000, [['h:1', 'h', 0, 1000], ['p:1', 'p', 1500, 6000]], ['q', 6500])],
};

const flush = () => new Promise((r) => setTimeout(r, 0));

function rig(over: Partial<EngineDeps> = {}) {
  const log: string[] = [];
  const lines: (string | null)[] = [];
  const checks: string[] = [];
  const done = new Set<string>();
  let ev: AudioEvents | null = null;
  const engine = createListenEngine({
    createPlayer: (e) => {
      ev = e;
      return {
        load: (url, at, rate, autoplay) => log.push(`load ${url} @${at} x${rate}${autoplay ? '' : ' paused'}`),
        prime: () => undefined,
        play: () => log.push('play'),
        pause: () => log.push('pause'),
        seek: (s) => log.push(`seek ${s}`),
        setRate: (r) => log.push(`rate ${r}`),
        release: () => log.push('release'),
      };
    },
    manifest: async () => MANIFEST,
    url: async (p, fresh) => `https://api${p}?p=${fresh ? 'new' : 'pass'}`,
    failure: () => 'failed',
    onLine: (s) => lines.push(s?.id ?? null),
    onHold: (h) => checks.push(h.block),
    answered: (q) => done.has(q),
    ...over,
  });
  return { engine, log, lines, checks, done, ev: () => ev! };
}

const IDS = ['a', 'h', 'p', 'q'];

describe('the Listen engine', () => {
  it('starts from the section in view, follows the sentences, and plays on to the next section', async () => {
    const r = rig();
    r.engine.start(IDS, 'p');
    await flush();
    expect(r.log).toEqual(['load https://api/media/listen/h.mp3?p=pass @1.5 x1']);
    expect(r.engine.get().phase).toBe('loading');
    r.ev().playing(true);
    expect(r.engine.get().phase).toBe('playing');
    r.ev().time(1.6);
    expect(r.lines).toEqual(['p:1']);
    r.ev().ended();
    await flush();
    expect(r.engine.get().phase).toBe('off');
    expect(r.lines.at(-1)).toBeNull();
  });

  it('goes on to the next section at a file’s end, and ignores the pause the platform reports there', async () => {
    const r = rig();
    r.engine.start(IDS, 'a');
    await flush();
    r.ev().playing(true);
    r.ev().time(4.8);
    r.ev().playing(false);
    expect(r.engine.get().phase).toBe('playing');
    r.ev().ended();
    await flush();
    expect(r.log.at(-1)).toBe('load https://api/media/listen/h.mp3?p=pass @0 x1');
  });

  it('stops at a quick check and shows it; play goes on from there', async () => {
    const r = rig();
    r.engine.start(IDS, 'h');
    await flush();
    r.ev().playing(true);
    r.ev().time(6.2);
    r.ev().time(6.6);
    expect(r.checks).toEqual(['q']);
    expect(r.engine.get()).toMatchObject({ phase: 'paused', held: { kind: 'check', block: 'q' } });
    r.engine.resume();
    r.ev().time(6.9);
    expect(r.checks).toEqual(['q']);
    expect(r.engine.get().phase).toBe('playing');
  });

  it('pauses when another app or a call takes the sound', async () => {
    const r = rig();
    r.engine.start(IDS, 'h');
    await flush();
    r.ev().playing(true);
    r.ev().time(2);
    r.ev().playing(false);
    expect(r.engine.get().phase).toBe('paused');
  });

  it('skips within a file by seeking, and across a section end by loading the other file', async () => {
    const r = rig();
    r.engine.start(IDS, 'h');
    await flush();
    r.ev().playing(true);
    r.ev().time(2);
    r.engine.skipBy(3000);
    expect(r.log.at(-1)).toBe('seek 5');
    r.engine.skipBy(-7000);
    await flush();
    expect(r.log.at(-1)).toBe('load https://api/media/listen/open.mp3?p=pass @3 x1');
  });

  it('says not recorded yet, offline or failed, and tries again', async () => {
    const missing = rig({ manifest: async () => Promise.reject(new Error('404')), failure: () => 'notReady' });
    missing.engine.start(IDS, 'a');
    await flush();
    expect(missing.engine.get().phase).toBe('notReady');
    const off = rig({ url: async () => Promise.reject(new Error('net')), failure: () => 'offline' });
    off.engine.start(IDS, 'a');
    await flush();
    expect(off.engine.get().phase).toBe('offline');
    const bad = rig();
    bad.engine.start(IDS, 'a');
    await flush();
    bad.ev().failed();
    await flush();
    expect(bad.log.at(-1)).toBe('load https://api/media/listen/open.mp3?p=new @0 x1');
    bad.ev().failed();
    expect(bad.engine.get().phase).toBe('failed');
    bad.engine.retry(IDS, 'a');
    await flush();
    bad.ev().playing(true);
    expect(bad.engine.get().phase).toBe('playing');
  });

  it('keeps the speed for the next file', async () => {
    const r = rig();
    r.engine.setRate(1.5);
    r.engine.start(IDS, 'a');
    await flush();
    expect(r.log.at(-1)).toBe('load https://api/media/listen/open.mp3?p=pass @0 x1.5');
    expect(r.engine.clock().left).toBe(13_000);
  });

  it('stops cleanly when the meter stops the voice at the next section’s first sentence (review H1)', async () => {
    const box: { r?: ReturnType<typeof rig> } = {};
    const r = (box.r = rig({ onLine: (l) => void (l?.id === 'h:1' && box.r!.engine.stop()) }));
    r.engine.start(IDS, 'a');
    await flush();
    r.ev().playing(true);
    r.ev().ended();
    await flush();
    expect(r.engine.get().phase).toBe('off');
    expect(r.log.filter((l) => l.startsWith('load'))).toHaveLength(1);
  });

  it('keeps a pause made while the next section’s file is fetched (review M2)', async () => {
    const r = rig();
    r.engine.start(IDS, 'a');
    await flush();
    r.ev().playing(true);
    r.ev().ended();
    r.engine.pause();
    await flush();
    expect(r.log.at(-1)).toBe('load https://api/media/listen/h.mp3?p=pass @0 x1 paused');
    expect(r.engine.get().phase).toBe('paused');
  });

  it('reads the manifest again on Try again after it failed (review M1), and after a new version (L2)', async () => {
    let reads = 0;
    const r = rig({ manifest: async () => (++reads === 1 ? Promise.reject(new Error('500')) : MANIFEST) });
    r.engine.start(IDS, 'a');
    await flush();
    expect(r.engine.get().phase).toBe('failed');
    r.engine.retry(IDS, 'a');
    await flush();
    expect(reads).toBe(2);
    expect(r.engine.get().phase).toBe('loading');
    r.engine.forget();
    r.engine.start(IDS, 'a');
    await flush();
    expect(reads).toBe(3);
  });

  it('waits paused when the browser refuses to start the sound, and plays on a tap (review M3)', async () => {
    const r = rig();
    r.engine.start(IDS, 'a');
    await flush();
    r.ev().refused();
    expect(r.engine.get().phase).toBe('paused');
    r.engine.resume();
    expect(r.log.at(-1)).toBe('play');
  });

  it('says nothing is recorded from here on when the block in view is past every recording (review L1)', async () => {
    const r = rig();
    r.engine.start([...IDS, 'z'], 'z');
    await flush();
    expect(r.engine.get()).toMatchObject({ phase: 'notReady', rest: true });
  });
});

/** A case: step 1 asks q1 then reveals; step 2 asks nothing ("Think about it…") then reveals. */
const CASE: ListenManifest = {
  ...MANIFEST,
  sections: [
    sec(
      'c',
      40_000,
      [
        ['c:1', 'c', 0, 5000],
        ['c#s1:1', 'c', 6000, 9000, { part: 's1' }],
        ['c#s1:2', 'c', 10_000, 14_000, { part: 's1', reveals: 'q1' }],
        ['c:L1', 'c', 15_000, 17_000],
        ['c#s2:1', 'c', 20_000, 25_000, { part: 's2', reveal: true }],
        ['c:2', 'c', 26_000, 39_000],
      ],
      ['q1', 9500],
    ),
  ],
};

describe('a case’s reveal is never said before the doctor’s turn (review H2)', () => {
  const start = async () => {
    const r = rig({ manifest: async () => CASE });
    r.engine.start(['c', 'q1'], 'c');
    await flush();
    r.ev().playing(true);
    return r;
  };

  it('holds at the check, and again at the reveal when only the check was passed by a jump of time', async () => {
    const r = await start();
    r.ev().time(9);
    r.ev().time(12);
    // The time update ran past both the check and the reveal's start: back to just before the reveal, paused, never said.
    expect(r.engine.get()).toMatchObject({ phase: 'paused', held: { kind: 'check', question: 'q1' } });
    expect(r.lines).not.toContain('c#s1:2');
    expect(r.log.at(-1)).toBe('seek 9.499');
  });

  it('goes on into the reveal once she answers the check', async () => {
    const r = await start();
    r.ev().time(9);
    r.ev().time(9.6);
    expect(r.engine.get().held?.kind).toBe('check');
    r.done.add('q1');
    r.engine.answered('q1');
    expect(r.engine.get().phase).toBe('playing');
    r.ev().time(10.5);
    expect(r.lines.at(-1)).toBe('c#s1:2');
    expect(r.engine.get().phase).toBe('playing');
  });

  it('play at the check goes on (skipped), and the reveal plays after it', async () => {
    const r = await start();
    r.ev().time(9.6);
    r.engine.resume();
    r.ev().time(10.5);
    expect(r.engine.get().phase).toBe('playing');
    expect(r.lines.at(-1)).toBe('c#s1:2');
  });

  it('+15 s stops at an open reveal instead of landing in it, and stays there until play', async () => {
    const r = await start();
    r.ev().time(2);
    r.engine.skipBy(15_000);
    expect(r.log.at(-2)).toBe('seek 9.999');
    expect(r.engine.get()).toMatchObject({ phase: 'paused', held: { kind: 'reveal', question: 'q1' } });
    r.engine.skipBy(15_000);
    expect(r.engine.get().held?.kind).toBe('reveal');
    expect(r.lines).not.toContain('c#s1:2');
  });

  it('a reveal with no question waits for play, and a skip back into an open reveal lands at its start', async () => {
    const r = await start();
    r.done.add('q1');
    r.ev().time(19.5);
    r.ev().time(21);
    expect(r.engine.get()).toMatchObject({ phase: 'paused', held: { kind: 'reveal' } });
    expect(r.lines).not.toContain('c#s2:1');
    r.engine.resume();
    r.ev().time(21);
    expect(r.lines.at(-1)).toBe('c#s2:1');
  });

  it('pauses on a timer just before a reveal, so its first words are not heard between two time updates', async () => {
    vi.useFakeTimers();
    try {
      const r = rig({ manifest: async () => CASE });
      r.engine.start(['c', 'q1'], 'c');
      await vi.advanceTimersByTimeAsync(0);
      r.ev().playing(true);
      r.engine.setRate(2);
      r.done.add('q1');
      r.ev().time(19.5);
      expect(r.engine.get().phase).toBe('playing');
      vi.advanceTimersByTime(250);
      expect(r.engine.get()).toMatchObject({ phase: 'paused', held: { kind: 'reveal' } });
    } finally {
      vi.useRealTimers();
    }
  });

  it('resumes from a stored place (R1-162), tells the end of the last section, and says where the line is', async () => {
    const onEnd = vi.fn();
    const r = rig({ onEnd });
    r.engine.start(IDS, 'a', { sectionId: 'h', sentenceId: 'p:1' });
    await flush();
    expect(r.log).toEqual(['load https://api/media/listen/h.mp3?p=pass @1.5 x1']);
    r.ev().playing(true);
    r.ev().time(1.6);
    expect(r.engine.place()).toEqual({ sectionId: 'h', sentenceId: 'p:1', voice: 'standard' });
    expect(r.engine.manifest()?.slug).toBe('fuo');
    r.done.add('q');
    r.ev().ended();
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(r.engine.get().phase).toBe('off');
  });

  it('starts from the block in view when the stored section is not recorded', async () => {
    const r = rig();
    r.engine.start(IDS, 'a', { sectionId: 'gone', sentenceId: null });
    await flush();
    expect(r.log).toEqual(['load https://api/media/listen/open.mp3?p=pass @0 x1']);
  });

  it('stays paused at an answered check when the doctor paused during the verdict (review L2)', async () => {
    const r = rig();
    r.engine.start(IDS, 'h');
    await flush();
    r.ev().playing(true);
    r.ev().time(6.6);
    expect(r.engine.get().phase).toBe('paused');
    r.engine.answered('q', false);
    expect(r.engine.get().phase).toBe('paused');
    r.engine.resume();
    expect(r.engine.get().phase).toBe('playing');
  });

  it('tells the time left from a stored place, reading the manifest (UX U11)', async () => {
    const r = rig();
    expect(await r.engine.leftFrom({ sectionId: 'h', sentenceId: 'p:1' })).toBe(6500);
    expect(await r.engine.leftFrom({ sectionId: 'gone', sentenceId: null })).toBeNull();
  });

  it('pauses when the app is left, starts nothing while away, and waits for play when she is back', async () => {
    const r = rig();
    r.engine.start(IDS, 'p');
    await flush();
    r.ev().playing(true);
    r.engine.setAway(true);
    expect(r.engine.get().phase).toBe('paused');
    expect(r.log.at(-1)).toBe('pause');
    r.engine.resume();
    expect(r.engine.get().phase).toBe('paused');
    expect(r.log).not.toContain('play');
    r.engine.setAway(false);
    expect(r.engine.get().phase).toBe('paused');
    r.engine.resume();
    expect(r.log.at(-1)).toBe('play');
  });

  it('left while the file is being fetched: loads it paused, and play starts it when she is back', async () => {
    const r = rig();
    r.engine.start(IDS, 'p');
    r.engine.setAway(true);
    await flush();
    expect(r.log).toEqual(['load https://api/media/listen/h.mp3?p=pass @1.5 x1 paused']);
    expect(r.engine.get().phase).toBe('paused');
    r.engine.setAway(false);
    r.engine.resume();
    expect(r.log.at(-1)).toBe('play');
  });

  it('left while the player loads: stops the sound as it starts', async () => {
    const r = rig();
    r.engine.start(IDS, 'p');
    await flush();
    r.engine.setAway(true);
    r.ev().playing(true);
    expect(r.engine.get().phase).toBe('paused');
    expect(r.log.at(-1)).toBe('pause');
  });

  it('left at a check: an answer said while away does not start the voice; play goes on past it', async () => {
    const r = rig();
    r.engine.start(IDS, 'p');
    await flush();
    r.ev().playing(true);
    r.ev().time(6.6);
    expect(r.engine.get().held?.question).toBe('q');
    r.engine.setAway(true);
    r.engine.answered('q');
    expect(r.engine.get().phase).toBe('paused');
    r.engine.setAway(false);
    r.engine.resume();
    expect(r.log.at(-1)).toBe('play');
    expect(r.engine.get().held).toBeNull();
  });
});
