import { describe, expect, it } from 'vitest';
import { activeLink, clipStep, resumeOf, showsEnd, showsOutside, startFlow, type ClipConfig, type ClipEvent, type ClipFlow } from './clipFlow';
import { tubeRange } from './videoPart';

/** Runs a story of events through the flow, keeping every state, so a test reads as what the doctor sees. */
const run = (c: ClipConfig, events: ClipEvent[], from: ClipFlow = startFlow()): ClipFlow[] => {
  const states = [from];
  for (const e of events) states.push(clipStep(c, states[states.length - 1]!, e));
  return states;
};
const last = <T,>(xs: T[]): T => xs[xs.length - 1]!;
const seen = (c: ClipConfig, s: ClipFlow) => ({ player: !!s.playing && !showsEnd(c, s), end: showsEnd(c, s), outside: showsOutside(c, s), chip: !!activeLink(s), resume: resumeOf(c, s) });

const tube: ClipConfig = { part: { from: 760, to: 828, sourceSec: 48 * 60 }, durationSec: 68, youtube: true };
const link = { block: 'v1', from: 12, to: 40 };

describe('a YouTube part, as a doctor reads it (R1-159 narrative, review M4)', () => {
  it('poster → play link → its range pauses → scrub out → back → the part ends → Replay → Keep reading', () => {
    let s = startFlow();
    expect(seen(tube, s)).toEqual({ player: false, end: false, outside: false, chip: false, resume: null });

    // She taps "Play 0:12–0:40": the embed starts at 12:52 and ends only at the part's end; the stop is at 13:20.
    expect(tubeRange(tube.part, { start: 12, end: 40 })).toEqual({ embed: { start: 772, end: 828 }, stopAt: 800 });
    s = clipStep(tube, s, { type: 'granted', range: { start: 12, end: 40 }, link });
    // YouTube's first word is 0:00 before it moves: not her scrubbing away.
    s = last(run(tube, [{ type: 'time', sec: 0 }, { type: 'time', sec: 772 }, { type: 'time', sec: 790 }], s));
    expect(seen(tube, s)).toMatchObject({ player: true, end: false, outside: false, chip: true });

    // The range reaches 13:20: the player pauses there (no ended state), the chip goes back to "Play", no end card.
    s = clipStep(tube, s, { type: 'time', sec: 800 });
    expect(seen(tube, s)).toMatchObject({ player: true, end: false, chip: false });
    expect(s.position).toBe(40);

    // She scrubs to 5:00 of the lecture: "Outside the checked part."; and back inside, it goes.
    s = clipStep(tube, s, { type: 'time', sec: 300 });
    expect(seen(tube, s)).toMatchObject({ outside: true, end: false });
    // A scrub to 0:00 of the lecture is outside too, once the part has played (review L5).
    expect(seen(tube, clipStep(tube, s, { type: 'time', sec: 0 }))).toMatchObject({ outside: true });
    s = last(run(tube, [{ type: 'stopped' }, { type: 'granted', range: { start: 0, end: null }, link: null }, { type: 'time', sec: 760 }], s));
    expect(seen(tube, s)).toMatchObject({ player: true, outside: false, chip: false });

    // The part ends at 13:48 (YouTube's state 0 at `end=`): our card, and the resume point is gone.
    s = last(run(tube, [{ type: 'time', sec: 826.5 }, { type: 'ended' }], s));
    expect(seen(tube, s)).toEqual({ player: false, end: true, outside: false, chip: false, resume: null });
    expect(s.position).toBeNull();

    // Replay: the end card stays until the grant arrives (review M1); nothing stale is mounted in between.
    const asked = s;
    expect(showsEnd(tube, asked)).toBe(true);
    s = clipStep(tube, s, { type: 'granted', range: { start: 0, end: null }, link: null });
    expect(seen(tube, s)).toMatchObject({ player: true, end: false });
    expect(s.playing?.range).toEqual({ start: 0, end: null });

    // Keep reading (after another end): back to the poster.
    s = last(run(tube, [{ type: 'ended' }, { type: 'stopped' }], s));
    expect(seen(tube, s)).toEqual({ player: false, end: false, outside: false, chip: false, resume: null });
  });

  it('a state 0 well inside the part is a range stop, not the part end (review L4, U2)', () => {
    const s = last(run(tube, [{ type: 'granted', range: { start: 12, end: 40 }, link }, { type: 'time', sec: 799 }, { type: 'ended' }]));
    expect(seen(tube, s)).toMatchObject({ player: true, end: false, chip: false });
    expect(s.position).toBe(39);
  });

  it('a state 0 after she scrubbed past the part still shows our card, so the suggestions never show', () => {
    const s = last(run(tube, [{ type: 'granted', range: { start: 0, end: null }, link: null }, { type: 'time', sec: 770 }, { type: 'time', sec: 2800 }, { type: 'ended' }]));
    expect(showsEnd(tube, s)).toBe(true);
  });
});

describe('a clip of our own of 2 minutes or more, with resume', () => {
  const clip: ClipConfig = { part: { from: 600, to: 760, sourceSec: 48 * 60 }, durationSec: 160, youtube: false };

  it('plays from 0, keeps where she was, offers Start again | Resume, and forgets it at the end', () => {
    let s = last(run(clip, [{ type: 'granted', range: { start: 0, end: null }, link: null }, { type: 'time', sec: 30 }, { type: 'time', sec: 81.4 }]));
    expect(seen(clip, s)).toMatchObject({ player: true, outside: false, resume: null });
    // Another video starts: the poster offers the resume.
    s = clipStep(clip, s, { type: 'stopped' });
    expect(seen(clip, s).resume).toBe(81);
    // After a remount the hook starts from the kept position: still offered.
    expect(resumeOf(clip, startFlow(81.4))).toBe(81);
    // Resume plays from 1:21 in the clip's own time; a link range there pauses without clearing it.
    s = last(run(clip, [{ type: 'granted', range: { start: 81, end: null }, link: null }, { type: 'time', sec: 90 }, { type: 'paused' }, { type: 'stopped' }], s));
    expect(seen(clip, s).resume).toBe(90);
    // A stream's own end shows our card, and there is nothing to resume after it.
    s = last(run(clip, [{ type: 'granted', range: { start: 90, end: null }, link: null }, { type: 'ended' }], s));
    expect(seen(clip, s)).toMatchObject({ end: true, resume: null });
    expect(resumeOf(clip, clipStep(clip, s, { type: 'stopped' }))).toBeNull();
  });

  it('a link range pauses at its end (the chip goes back), and a pause unlights it too (review U3)', () => {
    const on = last(run(clip, [{ type: 'granted', range: { start: 12, end: 40 }, link: { block: 'v1', from: 12, to: 40 } }, { type: 'time', sec: 20 }]));
    expect(activeLink(on)).not.toBeNull();
    expect(activeLink(clipStep(clip, on, { type: 'time', sec: 40.1 }))).toBeNull();
    expect(activeLink(clipStep(clip, on, { type: 'paused' }))).toBeNull();
  });

  it('a clip under 2 minutes never offers a resume', () => {
    const short: ClipConfig = { ...clip, durationSec: 68 };
    const s = last(run(short, [{ type: 'granted', range: { start: 0, end: null }, link: null }, { type: 'time', sec: 30 }, { type: 'stopped' }]));
    expect(resumeOf(short, s)).toBeNull();
  });
});

describe('a whole video is unchanged', () => {
  const whole: ClipConfig = { part: null, durationSec: 372, youtube: true };
  it('only plays and stops: no end card, no outside row, no chip, no resume', () => {
    const states = run(whole, [{ type: 'granted', range: { start: 12, end: 40 }, link }, { type: 'time', sec: 3000 }, { type: 'ended' }]);
    for (const s of states) expect(seen(whole, s)).toMatchObject({ end: false, outside: false, chip: false, resume: null });
    expect(last(states).playing?.range).toEqual({ start: 12, end: 40 });
    expect(tubeRange(null, { start: 12, end: 40 })).toEqual({ embed: { start: 12, end: 40 }, stopAt: null });
    expect(last(run(whole, [{ type: 'stopped' }], last(states))).playing).toBeNull();
  });
});
