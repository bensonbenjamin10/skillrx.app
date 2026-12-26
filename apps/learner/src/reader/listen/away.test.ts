import type { ListenManifest } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { createListenEngine } from './engine';
import type { AudioEvents } from './player/port';

const MANIFEST: ListenManifest = {
  slug: 'fuo',
  version: 1,
  scriptVersion: 'v',
  voices: [{ voice: 'standard', state: 'ready', ready: 1, total: 1 }],
  default: 'standard',
  phrases: {},
  sections: [
    {
      id: 'h',
      title: 'T h',
      ready: { standard: true },
      durationMs: { standard: 8000 },
      audio: { standard: { path: '/h.mp3', bytes: 1 } },
      sentences: [{ id: 'p:1', block: 'p', at: { standard: [1500, 6000] } }],
      cues: [{ kind: 'check', block: 'q', questionId: 'q', keys: { '1': 'A' }, at: { standard: 6500 } }],
    },
  ],
};
const IDS = ['p', 'q'];
const flush = () => new Promise((r) => setTimeout(r, 0));

function rig() {
  const log: string[] = [];
  let ev: AudioEvents | null = null;
  const engine = createListenEngine({
    createPlayer: (e) => {
      ev = e;
      return { load: (_u, _at, _r, autoplay) => log.push(autoplay ? 'load' : 'load paused'), prime: () => {}, play: () => log.push('play'), pause: () => log.push('pause'), seek: () => {}, setRate: () => {}, release: () => {} };
    },
    manifest: async () => MANIFEST,
    url: async (p) => p,
    failure: () => 'failed',
    onLine: () => {},
    onHold: () => {},
    answered: () => false,
  });
  return { engine, log, ev: () => ev! };
}

describe('Listen when the app is left (R1-325)', () => {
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
    expect(r.log).toEqual(['load paused']);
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
