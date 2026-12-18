import { describe, expect, it } from 'vitest';
import { DevVoice } from './dev-voice.adapter';

describe('DevVoice: silence in the shape of speech', () => {
  it('gives each sentence about 60 ms a character of 24 ms MPEG-2 frames, marked back to back', async () => {
    const v = new DevVoice();
    const out = await v.synthesize({ voiceRef: null, sentences: [{ id: 'a:1', spoken: 'Twelve chars' }, { id: 'a:2', spoken: 'x' }] });
    // 12 characters × 60 ms = 720 ms = 30 frames; 1 character = 60 ms → 3 frames.
    expect(out.marks).toEqual([{ id: 'a:1', startMs: 0, endMs: 720 }, { id: 'a:2', startMs: 720, endMs: 792 }]);
    expect(out.mp3.length).toBe(33 * 96);
    expect([...out.mp3.subarray(0, 4)]).toEqual([0xff, 0xf3, 0x44, 0xc0]);
    expect([...out.mp3.subarray(96, 100)]).toEqual([0xff, 0xf3, 0x44, 0xc0]);
    expect([out.charsBilled, v.key()]).toEqual([0, expect.stringMatching(/^dev:silence:1:[0-9a-f]{8}$/)]);
    // Another process (another in-memory bucket) records again under its own key.
    expect(new DevVoice().key()).not.toBe(v.key());
  });
});
