import type { ListenManifest } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { createListenEngine, type EngineDeps } from './engine';
import type { AudioEvents } from './player/port';

const sec = (id: string, dur: number, sentences: [string, string, number, number][], check?: [string, number]): ListenManifest['sections'][number] => ({
  id,
  title: `T ${id}`,
  ready: { standard: true },
  durationMs: { standard: dur },
  audio: { standard: { path: `/media/listen/${id || 'open'}.mp3`, bytes: 1 } },
  sentences: sentences.map(([sid, block, s, e]) => ({ id: sid, block, at: { standard: [s, e] as [number, number] } })),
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
  let ev: AudioEvents | null = null;
  const engine = createListenEngine({
    createPlayer: (e) => {
      ev = e;
      return {
        load: (url, at, rate) => log.push(`load ${url} @${at} x${rate}`),
        play: () => log.push('play'),
        pause: () => log.push('pause'),
        seek: (s) => log.push(`seek ${s}`),
        setRate: (r) => log.push(`rate ${r}`),
        release: () => log.push('release'),
      };
    },
    manifest: async () => MANIFEST,
    url: async (p) => `https://api${p}?p=pass`,
    failure: () => 'failed',
    onLine: (s) => lines.push(s?.id ?? null),
    onCheck: (b) => checks.push(b),
    ...over,
  });
  return { engine, log, lines, checks, ev: () => ev! };
}

const IDS = ['a', 'h', 'p', 'q'];

describe('the Listen engine', () => {
  it('starts from the section in view, follows the sentences, and plays on to the next section', async () => {
    const r = rig();
    r.engine.start(IDS, 'p');
    await flush();
    expect(r.log).toEqual(['load https://api/media/listen/h.mp3?p=pass @0 x1']);
    expect(r.engine.get().phase).toBe('playing');
    r.ev().playing(true);
    r.ev().time(1.6);
    expect(r.lines).toEqual(['h:1', 'p:1']);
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
    expect(r.engine.get()).toMatchObject({ phase: 'paused', atCheck: true });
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
    expect(bad.engine.get().phase).toBe('failed');
    bad.engine.retry(IDS, 'a');
    await flush();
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
});
