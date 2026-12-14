import type { ListenManifest, WatchLaterItem } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { endList, lengthLabel, mediaCues, passedMedia, type MediaCue } from './media';

// R1-163: Watch later while listening (board ListenMedia, ListenStates2 "End of the note").

const ids = ['h1', 'p1', 'vid', 'p2', 'les', 'p3'];
const cues: MediaCue[] = [
  { block: 'vid', media: 'video', durationSec: 68 },
  { block: 'les', media: 'lesson', durationSec: 360 },
];
const none = new Set<string>();

describe('media cues', () => {
  it('reads each video and lesson cue once, in order, and none without a manifest', () => {
    const cue = (block: string, media: 'video' | 'lesson') => ({ kind: 'media', block, media, durationSec: 68, playable: media === 'video', at: { standard: 1000 } });
    const m = { sections: [{ cues: [{ kind: 'check', block: 'q', questionId: 'q', keys: {}, at: {} }, cue('vid', 'video')] }, { cues: [cue('les', 'lesson'), cue('vid', 'video')] }] } as unknown as ListenManifest;
    expect(mediaCues(m)).toEqual([
      { block: 'vid', media: 'video', durationSec: 68 },
      { block: 'les', media: 'lesson', durationSec: 68 },
    ]);
    expect(mediaCues(null)).toEqual([]);
    // L2: only the sections the voice plays; a cue in one it skips is never passed.
    const two = { sections: [{ id: 'a', cues: [cue('vid', 'video')] }, { id: 'b', cues: [cue('les', 'lesson')] }] } as unknown as ListenManifest;
    expect(mediaCues(two, ['b']).map((c) => c.block)).toEqual(['les']);
  });
});

describe('what the line has gone past', () => {
  it('adds a video once the line leaves it forward, not while it is said', () => {
    expect(passedMedia(ids, cues, 'p1', 'vid', none)).toEqual([]);
    expect(passedMedia(ids, cues, 'vid', 'p2', none).map((c) => c.block)).toEqual(['vid']);
  });
  it('adds what a +15 s skip jumps over, and both at once', () => {
    expect(passedMedia(ids, cues, 'p1', 'p2', none).map((c) => c.block)).toEqual(['vid']);
    expect(passedMedia(ids, cues, 'p1', 'p3', none).map((c) => c.block)).toEqual(['vid', 'les']);
  });
  it('adds nothing on a move back, on the first line, for a block not in the note, or one acted on already', () => {
    expect(passedMedia(ids, cues, 'p3', 'p1', none)).toEqual([]);
    expect(passedMedia(ids, cues, null, 'p3', none)).toEqual([]);
    expect(passedMedia(ids, cues, 'gone', 'p3', none)).toEqual([]);
    expect(passedMedia(ids, cues, 'p1', 'p3', new Set(['vid'])).map((c) => c.block)).toEqual(['les']);
  });
  it('at the note end passes what is left, the last block too', () => {
    expect(passedMedia(['p1', 'les'], cues, 'les', null, none).map((c) => c.block)).toEqual(['les']);
  });
});

describe('the end card', () => {
  it('says a video’s length as m:ss and a lesson’s in minutes', () => {
    expect(lengthLabel('video', 68)).toBe('1:08');
    expect(lengthLabel('video', 5)).toBe('0:05');
    expect(lengthLabel('lesson', 360)).toBe('6 min');
    expect(lengthLabel('lesson', 20)).toBe('1 min');
  });
  it('lists what waits and is still in the note', () => {
    const item = (blockId: string, x: Partial<WatchLaterItem>): WatchLaterItem => ({ blockId, kind: 'video', title: blockId, durationSec: 68, source: 'listen', state: 'waiting', gone: false, version: 1, addedAt: '2026-12-14T08:00:00.000Z', watchedAt: null, ...x });
    const list = [item('a', {}), item('b', { state: 'watched' }), item('c', { gone: true }), item('d', { kind: 'lesson' })];
    expect(endList(list, ['a', 'b', 'c', 'd']).map((i) => i.blockId)).toEqual(['a', 'd']);
    // L3: an item only in a newer version of the note has no place here to open.
    expect(endList(list, ['d']).map((i) => i.blockId)).toEqual(['d']);
  });
});
