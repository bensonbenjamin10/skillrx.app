import { describe, expect, it } from 'vitest';
import { countTo } from './countTo';
import { createSoundtrack } from './soundtrack';

function made() {
  const did: string[] = [];
  const volumes: number[] = [];
  const track = createSoundtrack({
    createSound: (asset) => ({ start: () => did.push(`${asset} start`), pause: () => did.push(`${asset} pause`), resume: () => did.push(`${asset} resume`), setVolume: (x) => volumes.push(x), release: () => did.push(`${asset} release`) }),
    music: 1,
    move: 2,
  });
  return { track, did, volumes };
}

describe('a film’s sound', () => {
  it('starts in the tap, stops with the film, and goes on where it was', () => {
    const m = made();
    m.track.play(true);
    m.track.scene();
    m.track.pause();
    m.track.play(false);
    expect(m.did).toEqual(['1 start', '2 start', '1 pause', '1 resume']);
    expect(m.volumes.at(-1)).toBe(0.5);
  });
  it('music off is silence, and no small sound between scenes', () => {
    const m = made();
    m.track.set(false);
    m.track.play(true);
    m.track.scene();
    expect(m.volumes.at(-1)).toBe(0);
    expect(m.did).not.toContain('2 start');
  });
});

it('a number counts up with its decimals and commas', () => {
  expect([countTo('250 mL', 0.5), countTo('1,234', 0.5), countTo('8.2 months', 0.5), countTo('60 to 65', 0.5, true), countTo('6 of 395', 1)]).toEqual(['125 mL', '617', '4.1 months', '30 to 33', '6 of 395']);
});
