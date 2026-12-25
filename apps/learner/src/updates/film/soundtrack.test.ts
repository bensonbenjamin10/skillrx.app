import type { FilmVoice } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import type { AudioEvents } from '../../reader/listen/player/port';
import { countTo } from './countTo';
import { createSoundtrack } from './soundtrack';

const voice: FilmVoice = { key: 'a'.repeat(64), startsMs: [0, 5000, 9000], totalMs: 13_000 };
const wait = () => new Promise((r) => setTimeout(r, 0));

function made(v: FilmVoice | null) {
  const did: string[] = [];
  let events!: AudioEvents;
  let at = 0;
  const volumes: number[] = [];
  const track = createSoundtrack(
    v,
    {
      createSound: (asset) => ({ start: () => did.push(`${asset} start`), pause: () => did.push(`${asset} pause`), resume: () => did.push(`${asset} resume`), setVolume: (x) => volumes.push(x), release: () => did.push(`${asset} release`) }),
      createPlayer: (e) => {
        events = e;
        return { load: (_u, s, _r, auto) => did.push(`load ${s} ${auto}`), prime: () => did.push('prime'), play: () => did.push('play'), pause: () => did.push('pause'), seek: (s) => did.push(`seek ${s}`), setRate: () => undefined, release: () => did.push('release') };
      },
      music: 1,
      move: 2,
      url: async (p, fresh) => (did.push(`url ${fresh}`), p),
      heard: (on) => did.push(`heard ${on}`),
    },
    () => at,
  );
  return { track, did, volumes, events: () => events, to: (s: number) => (at = s) };
}

describe('a film’s sound', () => {
  it('starts in the tap, the music under the voice, and the voice where the picture is', async () => {
    const m = made(voice);
    m.track.play(true);
    expect(m.did).toEqual(['prime', 'heard true', '1 start', 'url false']);
    m.to(0.2);
    await wait();
    expect(m.did.at(-1)).toBe('load 0.2 true');
    expect(m.volumes.at(-1)).toBe(0.22);
    m.events().time(3);
    expect(m.did.at(-1)).toBe('seek 0.2');
    m.track.pause();
    m.track.set({ music: true, voice: false });
    m.track.play(false);
    expect(m.did.at(-1)).toBe('1 resume');
    expect(m.volumes.at(-1)).toBe(0.5);
  });
  it('a voice that fails twice, or is refused, is said to be missing, and the music comes up', async () => {
    const m = made(voice);
    m.track.play(true);
    await wait();
    m.events().failed();
    await wait();
    expect(m.did).toContain('url true');
    expect(m.did).not.toContain('heard false');
    m.events().failed();
    expect(m.did.at(-1)).toBe('heard false');
    expect(m.volumes.at(-1)).toBe(0.5);
  });
  it('music off is silence, and no small sound between scenes', () => {
    const m = made(null);
    m.track.set({ music: false, voice: true });
    m.track.play(true);
    m.track.scene();
    expect(m.volumes.at(-1)).toBe(0);
    expect(m.did).not.toContain('2 start');
  });
});

it('a number counts up with its decimals and commas', () => {
  expect([countTo('250 mL', 0.5), countTo('1,234', 0.5), countTo('8.2 months', 0.5), countTo('60 to 65', 0.5, true), countTo('6 of 395', 1)]).toEqual(['125 mL', '617', '4.1 months', '30 to 33', '6 of 395']);
});
