import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { ListenManifest, TopicDocument } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { assembleManifest } from './listen-manifest';
import { listenOutline } from './listen-outline';
import { buildListenScript, variantAt } from './listen-script';

const hash = (s: string) => createHash('sha256').update(s).digest('hex');
const doc = TopicDocument.parse(JSON.parse(readFileSync(new URL('../../../../../../content/medicine/acute-kidney-injury.json', import.meta.url), 'utf8')));
const script = { ...buildListenScript(doc, { hash }), served: doc.topic.segments.map((s) => s.segment) };

describe('the Listen outline learning keeps places by (R1-25 P5)', () => {
  it('lists, per section, the ids the manifest gives the app, in the same order, at the same depth', () => {
    const tagged = script.sections.find((s) => s.variants.length > 1)!;
    const depth = tagged.variants.find((v) => !v.depths.includes(null))!.depths[0]!;
    for (const d of [null, depth]) {
      const manifest = ListenManifest.parse(
        assembleManifest({ slug: doc.topic.slug, version: 3, lexiconHash: 'f'.repeat(64), script, depth: d, standardKey: null, recording: () => undefined, hash }),
      );
      const outline = listenOutline(3, script, d);
      expect(outline.sections.map((s) => [s.id, s.title])).toEqual(manifest.sections.map((s) => [s.id, s.title]));
      expect(outline.sections.map((s) => s.said.map((x) => `${x.id}@${x.block}`))).toEqual(manifest.sections.map((s) => s.sentences.map((x) => `${x.id}@${x.block}`)));
    }
    const all = listenOutline(3, script, null).sections.find((s) => s.id === tagged.id)!;
    const at = listenOutline(3, script, depth).sections.find((s) => s.id === tagged.id)!;
    expect(all.said.length).toBe(variantAt(tagged, null).items.filter((i) => i.kind === 'sentence' || i.kind === 'line').length);
    expect(at.said.length).not.toBe(all.said.length);
  });

  it('names every question asked aloud as a check, in any variant, and nothing else', () => {
    const checks = listenOutline(3, script, null).checks;
    const asked = script.sections.flatMap((s) => s.variants.flatMap((v) => v.items.flatMap((i) => (i.kind === 'check' ? [i.questionId] : []))));
    expect(new Set(checks)).toEqual(new Set(asked));
    expect(checks.length).toBeGreaterThan(0);
    const warmupOnly = doc.warmup.filter((q) => !asked.includes(q));
    for (const q of warmupOnly) expect(checks).not.toContain(q);
  });
});
