import type { Block } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { watchMediaIn, watchMediaOf } from './watch-media';

const video = { type: 'video', id: 'b-video', title: ' MR murmur ', video: { id: 'mr-murmur', sha256: 'a'.repeat(64) }, durationSec: 68 } as unknown as Block;
const lesson = { type: 'active-lesson', id: 'b-lesson', title: 'Sort the shapes', minutes: 4 } as unknown as Block;
const text = { type: 'text', id: 'b-text', content: [] } as unknown as Block;

describe('watchMediaOf', () => {
  it('a video is its library entry, title and own length', () => {
    expect(watchMediaOf(video)).toEqual({ blockId: 'b-video', kind: 'video', ref: 'mr-murmur', title: 'MR murmur', durationSec: 68 });
  });
  it('a lesson is its own block, its minutes in seconds', () => {
    expect(watchMediaOf(lesson)).toEqual({ blockId: 'b-lesson', kind: 'lesson', ref: 'b-lesson', title: 'Sort the shapes', durationSec: 240 });
  });
  it('anything else is not something to watch', () => {
    expect(watchMediaOf(text)).toBeNull();
    expect(watchMediaIn([text, lesson, video]).map((m) => m.blockId)).toEqual(['b-lesson', 'b-video']);
  });
});
