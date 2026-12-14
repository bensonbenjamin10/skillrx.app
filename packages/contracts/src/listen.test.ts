import type { z } from 'zod';
import { describe, expect, it } from 'vitest';
import { ListenItem, ListenManifest, ListenScriptQuery, listenRoutes } from './listen';
import { routes } from './index';

const file = (n: number) => ({ path: `/media/listen/${'a'.repeat(64)}.mp3`, bytes: n });
const clip = { ...file(4000), segments: { stem: [0, 5200], 'confirm.B': [5200, 6100], 'wrong.A': [6100, 9000] } as Record<string, [number, number]> };

/** A note of two sections: the first recorded in the Standard voice, the second still recording; no teacher's voice. */
const manifest: z.input<typeof ListenManifest> = {
  slug: 'fever-of-unknown-origin',
  version: 3,
  scriptVersion: 'v3.r1.0123456789ab',
  voices: [
    { voice: 'standard', state: 'partial', ready: 1, total: 2 },
    { voice: 'teacher', state: 'none', ready: 0, total: 0 },
  ],
  default: 'standard',
  phrases: { standard: { ...file(9000), segments: { right: [0, 600], notRecorded: [600, 2200] } } },
  sections: [
    {
      id: 'h-fuo-definition',
      title: 'What counts as FUO',
      ready: { standard: true, teacher: false },
      durationMs: { standard: 61_000 },
      audio: { standard: file(240_000) },
      sentences: [
        { id: 'h-fuo-definition:1', block: 'h-fuo-definition', at: { standard: [0, 1800] } },
        { id: 'b-fuo-definition:1', block: 'b-fuo-definition', range: [0, 244], at: { standard: [1800, 16_000] } },
        { id: 'b-fuo-categories#r1:1', block: 'b-fuo-categories', part: 'r1', at: { standard: [16_000, 30_000] } },
        { id: 'b-fuo-neutropenic-pearl:L1', block: 'b-fuo-neutropenic-pearl', line: true, at: { standard: [30_000, 30_700] } },
        { id: 'b-case#s1:2', block: 'b-case', part: 's1', reveals: 'q-fuo-duration', at: { standard: [30_700, 33_000] } },
        { id: 'b-case#s2:2', block: 'b-case', part: 's2', reveal: true, at: { standard: [33_000, 35_000] } },
      ],
      cues: [
        { kind: 'check', block: 'b-fuo-q-duration', questionId: 'q-fuo-duration', keys: { '1': 'A', '2': 'B' }, at: { standard: 61_000 }, clip: { standard: clip } },
        { kind: 'media', block: 'b-vid', media: 'video', durationSec: 68, playable: true, at: { standard: 40_000 } },
      ],
    },
    { id: 'h-fuo-causes', title: 'The four causes', ready: { standard: false }, durationMs: {}, audio: {}, sentences: [{ id: 'h-fuo-causes:1', block: 'h-fuo-causes', at: {} }], cues: [] },
  ],
};

describe('ListenManifest (R1-25, plan v2.5)', () => {
  it('takes per-section readiness, partial voices, a check with its clip and one without', () => {
    expect(ListenManifest.parse(manifest).sections[1]!.ready).toEqual({ standard: false });
    const noClip = structuredClone(manifest);
    delete (noClip.sections[0]!.cues[0] as { clip?: unknown }).clip;
    expect(ListenManifest.safeParse(noClip).success).toBe(true);
  });

  it('refuses audio or times for a voice in which the section is not ready', () => {
    const bad = structuredClone(manifest);
    bad.sections[1]!.audio = { standard: file(10) };
    const r = ListenManifest.safeParse(bad);
    expect(r.success).toBe(false);
    expect(r.error!.issues[0]!.path).toEqual(['sections', 1, 'ready', 'standard']);
    const timed = structuredClone(manifest);
    timed.sections[1]!.sentences[0]!.at = { standard: [0, 10] };
    expect(ListenManifest.safeParse(timed).success).toBe(false);
  });

  it('only the teacher’s voice can be "none"; a range runs forward; a span ends after it starts', () => {
    const none = structuredClone(manifest);
    (none.voices as unknown[])[0] = { voice: 'standard', state: 'none', ready: 0, total: 2 };
    expect(ListenManifest.safeParse(none).success).toBe(false);
    const back = structuredClone(manifest);
    back.sections[0]!.sentences[1]!.range = [10, 5];
    expect(ListenManifest.safeParse(back).success).toBe(false);
    const both = structuredClone(manifest);
    both.sections[0]!.sentences[4]!.reveal = true;
    expect(ListenManifest.safeParse(both).success).toBe(false);
    const lineReveal = structuredClone(manifest);
    lineReveal.sections[0]!.sentences[3]!.reveal = true;
    expect(ListenManifest.safeParse(lineReveal).success).toBe(false);
    const span = structuredClone(manifest);
    span.sections[0]!.sentences[0]!.at = { standard: [900, 100] };
    expect(ListenManifest.safeParse(span).success).toBe(false);
  });
});

describe('ListenItem', () => {
  it('a verbatim sentence carries a range; a check maps spoken numbers to the letters on screen', () => {
    expect(ListenItem.parse({ kind: 'sentence', id: 'b:1', block: 'b', range: [0, 5], text: 'Fever', spoken: 'Fever.' })).toMatchObject({ range: [0, 5] });
    expect(ListenItem.safeParse({ kind: 'check', block: 'b', questionId: 'q', keys: { '1': 'A', '2': 'F' } }).success).toBe(false);
    expect(ListenItem.safeParse({ kind: 'check', block: 'b', questionId: 'q', keys: { one: 'A' } }).success).toBe(false);
    expect(ListenItem.safeParse({ kind: 'media', block: 'b', media: 'audio', durationSec: 5, playable: true }).success).toBe(false);
  });

  it('a case reveal waits for its question (`reveals`) or follows a pause line (`reveal`), never both (review M1)', () => {
    const reveal = { kind: 'sentence', id: 'c#s1:2', block: 'c', part: 's1', text: 'Doxycycline.', spoken: 'Doxycycline.' } as const;
    expect(ListenItem.parse({ ...reveal, reveals: 'q-one' })).toMatchObject({ reveals: 'q-one' });
    expect(ListenItem.parse({ ...reveal, reveal: true })).toMatchObject({ reveal: true });
    expect(ListenItem.safeParse({ ...reveal, reveals: 'q-one', reveal: true }).success).toBe(false);
    expect(ListenItem.safeParse({ ...reveal, reveal: false }).success).toBe(false);
  });
});

describe('the admin’s script route', () => {
  it('is an admin GET by slug, with an optional segment', () => {
    expect(routes.listen.script).toBe(listenRoutes.script);
    expect([listenRoutes.script.method, listenRoutes.script.path, listenRoutes.script.admin]).toEqual(['GET', '/v1/admin/content/topics/:slug/listen-script', true]);
    expect(ListenScriptQuery.parse({})).toEqual({});
    expect(ListenScriptQuery.safeParse({ segment: 'intern' }).success).toBe(false);
  });
});
