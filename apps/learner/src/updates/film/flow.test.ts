import { FILM_LEAD_SECONDS, sceneSeconds } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { figuresIn, flowLines, wordWays } from './flow';
import { poseAt, trackOf } from './track';

const say = 'Give a small bolus over 15 to 30 minutes, then look at the patient again before you give any more.';

describe('a scene’s sentence', () => {
  it('is broken into even lines that fit, with every word kept', () => {
    const lines = flowLines(say);
    expect(lines.join(' ')).toBe(say);
    expect(Math.max(...lines.map((l) => l.length))).toBeLessThanOrEqual(38);
    expect(Math.min(...lines.map((l) => l.length))).toBeGreaterThan(20);
  });
  it('is broken by how wide its letters are', () => {
    const wide = 'an amniocentesis-informed management';
    expect(flowLines(wide).length).toBe(2);
    expect(flowLines('the first full trial, still in little')).toHaveLength(1);
  });
  it('has its figures apart', () => {
    expect(figuresIn('78% against 49%, over 1,234 women').filter((r) => r.figure).map((r) => r.text)).toEqual(['78%', '49%', '1,234']);
  });
  it('takes the line’s place, a line at a time, and all of it stands at the end', () => {
    const secs = sceneSeconds({ scenes: [{ say }] as never })[0]!;
    const w = wordWays({ say }, false);
    expect(poseAt(w.line, FILM_LEAD_SECONDS - 0.5).show).toBe(1);
    expect(poseAt(w.line, FILM_LEAD_SECONDS).show).toBe(0);
    expect(w.flow.map((l) => poseAt(l, FILM_LEAD_SECONDS + 0.6).show)).toEqual([1, 0, 0]);
    expect(w.flow.map((l) => trackOf(l, secs).poses.at(-1)!.show)).toEqual([1, 1, 1]);
  });
  it('only fades for a doctor who asked for less motion', () => {
    const w = wordWays({ say }, true, 40);
    expect([w.title, w.line, ...w.flow].every((l) => l.enter === 'fade' && !l.then?.dy)).toBe(true);
  });
});
