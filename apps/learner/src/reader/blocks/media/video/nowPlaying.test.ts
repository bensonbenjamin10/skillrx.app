import { describe, expect, it, vi } from 'vitest';
import { CARD, createNowPlaying, noteVideo } from './nowPlaying';

describe('the one video that plays in a note', () => {
  it('stops the player that played before when another starts', () => {
    const np = createNowPlaying();
    const a = vi.fn();
    const b = vi.fn();
    np.claim(noteVideo('v1'), a);
    np.claim(`${CARD}1`, b);
    expect(a).toHaveBeenCalledTimes(1);
    expect(b).not.toHaveBeenCalled();
    expect(np.stateOf(noteVideo('v1'))).toBeNull();
    expect(np.stateOf(`${CARD}1`)).toBe('playing');
  });

  it('does not stop a player that claims again (a new part of the same video)', () => {
    const np = createNowPlaying();
    const a = vi.fn();
    np.claim('x', a);
    np.claim('x', a);
    expect(a).not.toHaveBeenCalled();
    expect(np.stateOf('x')).toBe('playing');
  });

  it('a player paused at its part\'s end is not playing, and can still be stopped', () => {
    const np = createNowPlaying();
    const a = vi.fn();
    np.claim('x', a);
    np.leave('x');
    expect(np.stateOf('x')).toBeNull();
    np.stop('x');
    expect(a).toHaveBeenCalledTimes(1);
    np.stop('x');
    expect(a).toHaveBeenCalledTimes(1);
  });

  it('a paused player is left alone when another starts', () => {
    const np = createNowPlaying();
    const a = vi.fn();
    np.claim('x', a);
    np.leave('x');
    np.claim('y', vi.fn());
    expect(a).not.toHaveBeenCalled();
  });

  it('says a player could not load until it starts again', () => {
    const np = createNowPlaying();
    np.claim('x', vi.fn());
    np.leave('x', true);
    expect(np.stateOf('x')).toBe('failed');
    np.claim('x', vi.fn());
    expect(np.stateOf('x')).toBe('playing');
  });

  it('stops one video and starts another in the same tick, losing neither', () => {
    const np = createNowPlaying();
    const a = vi.fn();
    np.claim(noteVideo('v1'), a);
    np.stop(noteVideo('v1'));
    np.claim(noteVideo('v2'), vi.fn());
    expect(a).toHaveBeenCalledTimes(1);
    expect(np.stateOf(noteVideo('v2'))).toBe('playing');
  });

  it('halts only a playing card', () => {
    const np = createNowPlaying();
    const note = vi.fn();
    const card = vi.fn();
    np.claim(noteVideo('v1'), note);
    np.halt(CARD);
    expect(note).not.toHaveBeenCalled();
    np.claim(`${CARD}1`, card);
    np.halt(CARD);
    expect(card).toHaveBeenCalledTimes(1);
    expect(np.stateOf(`${CARD}1`)).toBeNull();
  });

  it('tells its listeners, and forgets a player that is gone', () => {
    const np = createNowPlaying();
    const heard = vi.fn();
    const off = np.subscribe(heard);
    const a = vi.fn();
    np.claim('x', a);
    np.forget('x');
    expect(heard).toHaveBeenCalledTimes(2);
    expect(np.stateOf('x')).toBeNull();
    np.stop('x');
    expect(a).not.toHaveBeenCalled();
    off();
    np.claim('y', vi.fn());
    expect(heard).toHaveBeenCalledTimes(3);
  });
});
