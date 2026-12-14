import { describe, expect, it } from 'vitest';
import { atPartEnd, CLIP_KEYS, clipKey, endLine, fromTube, keyStep, lectureLength, outsidePart, ownTime, partMeta, playerRange, posterBadge, readTubeMessage, resumeAt, TUBE_PAUSE, tubeRange, wholeLabel, withJsApi } from './videoPart';

const part = { from: 760, to: 828, sourceSec: 48 * 60 };

describe('a video part (R1-159, plan F)', () => {
  it('says the lecture it is from', () => {
    expect(lectureLength(48 * 60)).toBe('48 min lecture');
    expect(lectureLength(20)).toBe('1 min lecture');
    expect(lectureLength(150 * 60)).toBe('2 h 30 min lecture');
    expect(lectureLength(120 * 60)).toBe('2 h lecture');
  });

  it('draws a clip of our own as its own video, and a YouTube part as where it plays', () => {
    expect(partMeta(part, 68, false, false)).toBe('Clip · 1:08 · from a 48 min lecture · captions and transcript');
    expect(partMeta(part, 68, false, true)).toBe('Clip · 1:08 · from a 48 min lecture');
    expect(partMeta(part, 68, true, false)).toBe('Plays 12:40 to 13:48 · of a 48 min lecture · YouTube, may show ads');
  });

  it('puts where a YouTube part plays on its poster, and the length on any other', () => {
    expect(posterBadge(part, 68, true)).toBe('Plays 12:40 to 13:48');
    expect(posterBadge(part, 68, false)).toBe('1:08');
    expect(posterBadge(null, 372, true)).toBe('6:12');
  });

  it('words the end card and "Whole clip"', () => {
    expect(endLine(part, 68, true)).toBe('YouTube · 12:40 to 13:48');
    expect(endLine(part, 68, false)).toBe('Clip · 1:08');
    expect(wholeLabel(part)).toBe('Whole clip');
    expect(wholeLabel(undefined)).toBe('Whole video');
  });

  it('offers a resume only on a part of 2 minutes or more, part-way through', () => {
    expect(resumeAt(68, 30)).toBeNull();
    expect(resumeAt(120, 80.6)).toBe(80);
    expect(resumeAt(300, 3)).toBeNull();
    expect(resumeAt(300, 297)).toBeNull();
    expect(resumeAt(300, null)).toBeNull();
  });

  it('reads a YouTube part in the lecture’s time, and knows when it is outside or at its end', () => {
    expect(ownTime(part, true, 772)).toBe(12);
    expect(ownTime(part, false, 12)).toBe(12);
    expect(outsidePart(part, 760)).toBe(false);
    expect(outsidePart(part, 829)).toBe(false);
    expect(outsidePart(part, 700)).toBe(true);
    expect(outsidePart(part, 900)).toBe(true);
    expect(atPartEnd(68, 67.6)).toBe(true);
    expect(atPartEnd(68, 60)).toBe(false);
  });

  it('steps 5 s with the arrow keys, inside the clip', () => {
    expect(keyStep('ArrowLeft', 3, 68)).toBe(0);
    expect(keyStep('ArrowRight', 20, 68)).toBe(25);
    expect(keyStep('ArrowRight', 66, 68)).toBe(68);
    expect(keyStep(' ', 20, 68)).toBeNull();
  });

  it('maps a YouTube part’s range into the lecture, and leaves anything else alone', () => {
    expect(playerRange(part, true, { start: 12, end: 40 })).toEqual({ start: 772, end: 800 });
    expect(playerRange(part, true, { start: 0, end: null })).toEqual({ start: 760, end: 828 });
    expect(playerRange(part, false, { start: 12, end: 40 })).toEqual({ start: 12, end: 40 });
    expect(playerRange(null, true, { start: 12, end: null })).toEqual({ start: 12, end: null });
  });

  it('reads what YouTube’s embed reports, and nothing else', () => {
    expect(readTubeMessage('{"event":"infoDelivery","info":{"currentTime":772.4,"playerState":1}}')).toEqual({ time: 772.4, ended: false });
    expect(readTubeMessage({ event: 'infoDelivery', info: { playerState: 0 } })).toEqual({ time: null, ended: true });
    expect(readTubeMessage({ event: 'onStateChange', info: 0 })).toEqual({ time: null, ended: true });
    expect(readTubeMessage('not json')).toBeNull();
    expect(readTubeMessage({ event: 'initialDelivery' })).toBeNull();
    expect(withJsApi('https://www.youtube-nocookie.com/embed/abcdefghijk?rel=0')).toBe('https://www.youtube-nocookie.com/embed/abcdefghijk?rel=0&enablejsapi=1');
  });
});

describe('a play link', () => {
  it('is the same link when it names the same block and range', async () => {
    const { sameLink } = await import('./videoPart');
    expect(sameLink({ block: 'v', from: 12, to: 40 }, { block: 'v', from: 12, to: 40 })).toBe(true);
    expect(sameLink({ block: 'v', from: 12, to: 40 }, { block: 'v', from: 12 })).toBe(false);
    expect(sameLink({ block: 'v', chapter: 'c1' }, { block: 'w', chapter: 'c1' })).toBe(false);
  });
});

describe('the YouTube embed of a part, and the clip keys (review L2, L4, U7)', () => {
  it('ends the embed at the part end and stops a shorter range itself', () => {
    expect(tubeRange(part, { start: 0, end: null })).toEqual({ embed: { start: 760, end: 828 }, stopAt: null });
    expect(tubeRange(part, { start: 12, end: 68 })).toEqual({ embed: { start: 772, end: 828 }, stopAt: null });
    expect(tubeRange(part, { start: 12, end: 40 }).stopAt).toBe(800);
  });
  it('hears only YouTube’s privacy embed', () => {
    expect(fromTube('https://www.youtube-nocookie.com')).toBe(true);
    expect(fromTube('https://evil.example')).toBe(false);
    expect(TUBE_PAUSE).toContain('pauseVideo');
  });
  it('reads the clip keys its hint row names', () => {
    expect(clipKey(' ')).toBe('pause');
    expect(clipKey('C')).toBe('captions');
    expect(clipKey('t')).toBe('transcript');
    expect(clipKey('f')).toBe('fullscreen');
    expect(clipKey('x')).toBeNull();
    expect(CLIP_KEYS.map((k) => k.keys)).toEqual(['Space', '← →', 'C', 'T', 'F']);
  });
});
