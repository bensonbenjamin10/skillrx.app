import { describe, expect, it } from 'vitest';
import { atEnd, clipAt, clipLength, cueChipWords, currentChapter, footShare, footTime, leavesRange, playLabel, seekAt, seekValue, shareAt, showsKeys, stepAt, stretchBand } from './videoFoot';
import { canFullScreen, toggleFullScreen } from './webFullScreen';
import { endLine, partMeta, posterBadge } from './videoPart';

const part = { from: 760, to: 828, sourceSec: 2880 };
const chapters = [
  { id: 'c1', from: 0, to: 22, title: 'The view that shows it' },
  { id: 'c2', from: 22, to: 68, title: 'The flicker, out of step' },
];

describe('our own foot (design pass V1)', () => {
  it('says the clip’s own time and length, never the file’s', () => {
    expect(footTime(26.4, 68)).toBe('0:26 / 1:08');
    // A file that runs past the cut still reads as the clip.
    expect(footTime(150, 68)).toBe('1:08 / 1:08');
    expect(footTime(-0.2, 68)).toBe('0:00 / 1:08');
    expect(clipAt(Number.NaN, 68)).toBe(0);
  });
  it('fills the track by the share played, and a tap seeks inside the clip', () => {
    expect(footShare(34, 68)).toBe(0.5);
    expect(footShare(10, 0)).toBe(0);
    expect(seekAt(0.25, 68)).toBe(17);
    expect(seekAt(1.4, 68)).toBe(68);
    expect(seekAt(-1, 68)).toBe(0);
  });
  it('never seeks on a share it cannot read: a web click has no locationX (review H1)', () => {
    expect(seekAt(Number.NaN, 68)).toBeNull();
    expect(seekAt(Number.POSITIVE_INFINITY, 68)).toBeNull();
    expect(seekAt(shareAt(Number.NaN, 0, 200), 68)).toBeNull();
    // No width yet: no seek.
    expect(seekAt(shareAt(150, 100, 0), 68)).toBeNull();
    // The pointer's page x less the track's left edge: 50 px into a 200 px track at 100 is a quarter.
    expect(seekAt(shareAt(150, 100, 200), 68)).toBe(17);
    // A drag off either end holds at the ends.
    expect(seekAt(shareAt(40, 100, 200), 68)).toBe(0);
    expect(seekAt(shareAt(900, 100, 200), 68)).toBe(68);
  });
  it('steps 5 s for a screen reader and the arrows, and says its value as time (review M4)', () => {
    expect(stepAt(26, 68, 1)).toBe(31);
    expect(stepAt(2, 68, -1)).toBe(0);
    expect(stepAt(66, 68, 1)).toBe(68);
    expect(seekValue(26.4, 68)).toBe('0:26 of 1:08');
  });
  it('plays again from 0 at the end (review M2)', () => {
    expect(atEnd(67.8, 68)).toBe(true);
    expect(atEnd(40, 68)).toBe(false);
    expect(atEnd(0, Number.NaN)).toBe(false);
  });
  it('lets a range go when the doctor scrubs out of it (review L1)', () => {
    const r = { start: 12, end: 40 };
    expect(leavesRange(20, r)).toBe(false);
    expect(leavesRange(45, r)).toBe(true);
    expect(leavesRange(5, r)).toBe(true);
    expect(leavesRange(60, { start: 0, end: null })).toBe(false);
  });
  it('shows the key hints only on the web at tablet and desktop widths (V4)', () => {
    expect(showsKeys(true, 'phone')).toBe(false);
    expect(showsKeys(true, 'tablet')).toBe(true);
    expect(showsKeys(true, 'desktop')).toBe(true);
    expect(showsKeys(false, 'desktop')).toBe(false);
  });
  it('goes full screen by whatever the browser has, and never throws (review M1)', () => {
    const calls: string[] = [];
    const iphoneDoc = {};
    const video = { webkitEnterFullscreen: () => void calls.push('video') };
    expect(canFullScreen(iphoneDoc, {}, video)).toBe(true);
    toggleFullScreen(iphoneDoc, {}, video);
    expect(calls).toEqual(['video']);
    expect(canFullScreen({}, {}, {})).toBe(false);
    expect(() => toggleFullScreen({}, {}, {})).not.toThrow();
    const box = { requestFullscreen: () => Promise.reject(new Error('no gesture')) };
    expect(() => toggleFullScreen({ fullscreenEnabled: true }, box, video)).not.toThrow();
    const throws = { webkitEnterFullscreen: () => { throw new Error('no metadata'); } };
    expect(() => toggleFullScreen({}, null, throws)).not.toThrow();
  });
  it('names its play button by what it does', () => {
    expect(playLabel(true)).toBe('Play');
    expect(playLabel(false)).toBe('Pause');
  });
});

describe('Rx plays a range (design pass V2)', () => {
  it('draws Rx’s stretch as a band on the track, in the clip’s own time', () => {
    const b = stretchBand({ from: 12, to: 40 }, 68)!;
    expect(b.left).toBeCloseTo(17.65, 1);
    expect(b.width).toBeCloseTo(41.18, 1);
    expect(stretchBand({ from: 60, to: 200 }, 68)!.width).toBeCloseTo(11.76, 1);
    expect(stretchBand(null, 68)).toBeNull();
    expect(stretchBand({ from: 40, to: 12 }, 68)).toBeNull();
    expect(stretchBand({ from: 90, to: 100 }, 68)).toBeNull();
  });
  it('the chip offers the part, then says Rx plays it', () => {
    expect(cueChipWords('0:12 to 0:40', false)).toBe('Plays 0:12 to 0:40');
    expect(cueChipWords('0:12 to 0:40', true)).toBe('Rx · 0:12 to 0:40');
  });
});

describe('the chapter that plays now', () => {
  it('lights the chapter the clip is in, none before the first report', () => {
    expect(currentChapter(chapters, null)).toBeNull();
    expect(currentChapter(chapters, 3)).toBe('c1');
    expect(currentChapter(chapters, 26)).toBe('c2');
    expect(currentChapter(chapters, 21.9)).toBe('c2');
    expect(currentChapter(chapters, 90)).toBeNull();
  });
});

describe('one length everywhere (design pass V3)', () => {
  it('a part’s length is its own, to − from, so meta, badge and end card agree', () => {
    // The block's durationSec disagreeing (the resume picture's fixture: 160 s on a 68 s part) no longer leaks.
    const len = clipLength(part, 160);
    expect(len).toBe(68);
    expect(partMeta(part, len, false, false)).toBe('Clip · 1:08 · from a 48 min lecture · captions and transcript');
    expect(posterBadge(part, len, false)).toBe('1:08');
    expect(endLine(part, len, false)).toBe('Clip · 1:08');
  });
  it('a whole video keeps its own length', () => {
    expect(clipLength(null, 372)).toBe(372);
    expect(clipLength({ from: 10, to: 10, sourceSec: 100 }, 30)).toBe(30);
  });
});
