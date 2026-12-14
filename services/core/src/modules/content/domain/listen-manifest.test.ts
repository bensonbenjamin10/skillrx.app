import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { ListenManifest, TopicDocument } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { assembleManifest, type RecordingFacts } from './listen-manifest';
import { plannedRecordings, sectionInput, type StoredListenScript } from './listen-recordings';
import { buildListenScript, variantAt } from './listen-script';

const hash = (s: string) => createHash('sha256').update(s).digest('hex');
const KEY = 'dev:silence:1';
const doc = TopicDocument.parse(JSON.parse(readFileSync(new URL('../../../../../../content/medicine/acute-kidney-injury.json', import.meta.url), 'utf8')));
const script: StoredListenScript = { ...buildListenScript(doc, { hash }), served: doc.topic.segments.map((s) => s.segment) };
const rows = plannedRecordings(script, KEY, hash);

/** Every file ready, each sentence a second long in order. */
const recorded = (keep: (kind: string, key: string) => boolean = () => true): Map<string, RecordingFacts> =>
  new Map(
    rows.map((r) => {
      const timings = Object.fromEntries(r.input.sentences.map((s, i) => [s.id, [i * 1000, i * 1000 + 900] as [number, number]]));
      return [r.key, keep(r.kind, r.key) ? { status: 'ready', bytes: 1000 + r.inputChars, durationMs: r.input.sentences.length * 1000, timings } : { status: 'pending', bytes: null, durationMs: null, timings: null }];
    }),
  );
const manifest = (facts: Map<string, RecordingFacts>, depth: string | null = null, standardKey: string | null = KEY) =>
  ListenManifest.parse(assembleManifest({ slug: doc.topic.slug, version: 3, lexiconHash: 'f'.repeat(64), script, depth, standardKey, recording: (k) => facts.get(k), hash }));

describe('assembleManifest: the doctor’s manifest of a live note', () => {
  it('every file recorded: the voice is ready, each section has its file, every sentence its time, every check its clip', () => {
    const m = manifest(recorded());
    expect(m.voices).toEqual([
      { voice: 'standard', state: 'ready', ready: script.sections.length, total: script.sections.length },
      { voice: 'teacher', state: 'unavailable', ready: 0, total: 0 },
    ]);
    expect([m.default, m.scriptVersion, m.phrases.standard?.path]).toEqual(['standard', 'v3.r1.ffffffffffff', expect.stringMatching(/^\/media\/listen\/[0-9a-f]{64}\.mp3$/)]);
    expect(m.phrases.standard!.segments.right).toEqual([0, 900]);
    for (const s of m.sections) {
      expect([s.ready.standard, s.audio.standard?.path]).toEqual([true, expect.stringMatching(/^\/media\/listen\//)]);
      expect(s.sentences.every((x) => x.at.standard)).toBe(true);
      for (const c of s.cues) if (c.kind === 'check') expect(Object.keys(c.clip!.standard!.segments)).toContain('stem');
    }
    // A cue's time is where the sentence before it ends; a reveal keeps its mark.
    const cued = m.sections.find((s) => s.cues.length)!;
    const cue = cued.cues[0]!;
    expect(cue.at.standard).toBeGreaterThan(0);
    expect(cued.sentences.some((x) => x.at.standard?.[1] === cue.at.standard)).toBe(true);
  });

  it('the doctor’s depth picks the variant: a depth that does not see a tagged block hears its own recording', () => {
    const tagged = script.sections.find((s) => s.variants.length > 1)!;
    const depth = tagged.variants.find((v) => !v.depths.includes(null))!.depths[0]!;
    const all = manifest(recorded()).sections.find((s) => s.id === tagged.id)!;
    const resident = manifest(recorded(), depth).sections.find((s) => s.id === tagged.id)!;
    const items = (d: string | null) => sectionInput(variantAt(tagged, d).items).sentences.length;
    expect([all.sentences.length, resident.sentences.length]).toEqual([items(null), items(depth)]);
    expect(items(null)).not.toBe(items(depth));
    expect(all.audio.standard!.path).not.toBe(resident.audio.standard!.path);
  });

  it('readiness is per section: unready sections carry no audio or times, the rest play (partial)', () => {
    const second = rows.filter((r) => r.kind === 'section')[1]!.key;
    const m = manifest(recorded((_, k) => k !== second));
    expect(m.voices[0]).toMatchObject({ state: 'partial', ready: script.sections.length - 1 });
    const off = m.sections[1]!;
    expect([off.ready.standard, off.audio, off.durationMs, off.sentences.some((s) => s.at.standard), off.cues.some((c) => c.at.standard !== undefined)]).toEqual([false, {}, {}, false, false]);
    expect(m.sections[0]!.ready.standard).toBe(true);
  });

  it('a question file not recorded never blocks the voice: the cue has no clip and the app shows the check on screen', () => {
    const m = manifest(recorded((kind) => kind !== 'question'));
    expect(m.voices[0]!.state).toBe('ready');
    const checks = m.sections.flatMap((s) => s.cues.filter((c) => c.kind === 'check'));
    expect(checks.length).toBeGreaterThan(0);
    expect(checks.every((c) => c.kind === 'check' && c.clip === undefined && c.at.standard !== undefined)).toBe(true);
  });

  it('no phrases yet, or nothing recorded: recording; no voice bound on this server: unavailable', () => {
    expect(manifest(recorded((kind) => kind !== 'phrases')).voices[0]!.state).toBe('recording');
    expect(manifest(recorded(() => false)).voices[0]).toMatchObject({ state: 'recording', ready: 0 });
    const none = manifest(recorded(), null, null);
    expect([none.voices[0]!.state, none.phrases, none.sections.every((s) => !s.ready.standard && !s.audio.standard)]).toEqual(['unavailable', {}, true]);
  });

  it('sentences keep their anchors and marks: ranges only on verbatim sentences, lines flagged', () => {
    const m = manifest(recorded());
    const all = m.sections.flatMap((s) => s.sentences);
    expect(all.some((s) => s.range)).toBe(true);
    expect(all.some((s) => s.line && !s.range)).toBe(true);
    expect(all.filter((s) => s.line).every((s) => s.range === undefined && s.reveals === undefined && !s.reveal)).toBe(true);
  });
});
