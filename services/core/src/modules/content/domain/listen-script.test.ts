import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { type ListenItem, TopicDocument } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { selectedLine } from './grounding-places';
import { compileLexicon, LISTEN_LEXICON_DATA } from './listen-lexicon';
import { buildListenScript, LISTEN_PHRASES, type ListenScript, rxSaid, variantAt } from './listen-script';

const hash = (s: string) => createHash('sha256').update(s).digest('hex');
const PILOTS = ['fever-of-unknown-origin', 'infective-endocarditis', 'community-acquired-pneumonia', 'diabetic-ketoacidosis', 'acute-kidney-injury'];
const pilot = (slug: string): TopicDocument =>
  TopicDocument.parse(JSON.parse(readFileSync(new URL(`../../../../../../content/medicine/${slug}.json`, import.meta.url), 'utf8')));
const build = (doc: TopicDocument, extra: Partial<Parameters<typeof buildListenScript>[1]> = {}) => buildListenScript(doc, { hash, ...extra });
const hashes = (s: ListenScript) => Object.fromEntries(s.sections.map((x) => [x.id, x.variants.map((v) => v.hash)]));
const allItems = (s: ListenScript) => s.sections.flatMap((x) => x.variants.flatMap((v) => v.items));
const COMPOSED_ONLY = new Set(['table', 'image', 'labelled-image', 'video', 'active-lesson', 'question']);

describe('Listen: the script of the five pilot notes', () => {
  for (const slug of PILOTS) {
    const doc = pilot(slug);
    const script = build(doc);
    const blocks = new Map(doc.blocks.map((b) => [b.id, b]));

    it(`${slug}: every range slices back, through the Ask Rx anchor reader, to exactly the words it says; composed items have none`, () => {
      let ranged = 0;
      for (const i of allItems(script)) {
        if (i.kind !== 'sentence') continue;
        const b = blocks.get(i.block)!;
        if (!i.range) {
          if (b.type === 'heading' && b.level === 2) throw new Error(`${i.id}: a sub-heading is verbatim and should carry a range`);
          continue;
        }
        ranged += 1;
        // The anchor the app sends for Ask (E4) is { block, part, cell, range }; the reader cuts the same words back.
        expect(selectedLine(b, { part: i.part ?? null, cell: i.cell ?? null, range: i.range }), i.id).toEqual({ ok: true, line: i.text });
        expect(COMPOSED_ONLY.has(b.type) || (b.type === 'heading' && b.level === 1), i.id).toBe(false);
      }
      expect(ranged).toBeGreaterThan(40);
    });

    it(`${slug}: item ids are unique in each variant and shaped <block>[#part]:n or <block>:Ln; every depth hears exactly one variant`, () => {
      for (const s of script.sections) {
        for (const v of s.variants) {
          const ids = v.items.flatMap((i) => ('id' in i ? [i.id] : []));
          expect(new Set(ids).size, s.id).toBe(ids.length);
          for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+(#[a-z0-9-]+)?(@\d+)?:(\d+|L\d+)$/);
        }
        const depths = s.variants.flatMap((v) => v.depths);
        expect(depths.sort()).toEqual([null, ...doc.topic.segments.map((x) => x.segment)].sort());
      }
      expect(script.sections[0]!.title.length).toBeGreaterThan(0);
    });

    it(`${slug}: every check has its question's file (stem with letters, a confirm per option, a wrong line per wrong option)`, () => {
      const checks = allItems(script).filter((i): i is Extract<ListenItem, { kind: 'check' }> => i.kind === 'check');
      expect(checks.length).toBeGreaterThan(2);
      for (const c of checks) {
        const q = script.questions.find((x) => x.id === c.questionId)!;
        const src = doc.questions.find((x) => x.id === c.questionId)!;
        expect(q.keys).toEqual(c.keys);
        expect(q.segments.map((x) => x.name)).toEqual(['stem', ...src.options.map((o) => `confirm.${o.key}`), ...src.options.filter((o) => o.key !== src.correct).map((o) => `wrong.${o.key}`)]);
        expect(q.segments[0]!.spoken).toContain(`Option ${src.options[0]!.key}, `);
        expect(q.segments.find((x) => x.name.startsWith('wrong.'))!.spoken).toMatch(new RegExp(`^The answer is ${src.correct}, `));
      }
    });
  }

  it('a sentence is never longer than the voice takes (clause splits), and nothing reads a page or a credit', () => {
    for (const slug of PILOTS) {
      for (const i of allItems(build(pilot(slug)))) {
        if (i.kind === 'sentence' || i.kind === 'line') {
          expect(i.spoken.length, i.id).toBeLessThanOrEqual(320);
          expect(i.spoken, i.id).not.toMatch(/https?:|p\.\s?\d|©/);
        }
      }
    }
  });

  it('a section tagged by depth has one recording per distinct variant; an untagged one is recorded once for every depth', () => {
    const doc = pilot('acute-kidney-injury');
    const script = build(doc);
    const manage = script.sections.find((s) => s.id === 'h-aki-manage')!;
    expect(manage.variants.map((v) => v.depths)).toEqual([[null, 'resident', 'pg'], ['mbbs']]);
    // A doctor of a segment the note does not serve hears every block (the null variant), the most of any.
    expect(variantAt(manage, null).chars).toBeGreaterThan(variantAt(manage, 'mbbs').chars);
    expect(variantAt(manage, 'resident')).toBe(variantAt(manage, null));
    expect(script.sections.find((s) => s.id === 'h-aki-define')!.variants).toHaveLength(1);
    // Characters to record count each distinct variant once, plus questions and phrases.
    const distinct = new Map(script.sections.flatMap((s) => s.variants.map((v) => [v.hash, v.chars] as const)));
    const segs = [...script.questions.flatMap((q) => q.segments), ...script.phrases.segments].reduce((n, x) => n + x.spoken.length, 0);
    expect(script.chars).toBe([...distinct.values()].reduce((a, b) => a + b, 0) + segs);
  });
});

describe('Listen: hashes, so a republish re-records only what changed', () => {
  const doc = pilot('fever-of-unknown-origin');
  const before = hashes(build(doc));

  it('the same text gives the same hashes, whatever the version or the order of the questions list', () => {
    const again = structuredClone(doc);
    again.questions.reverse();
    again.drafting.draftedAt = '2027-01-01T00:00:00Z';
    expect(hashes(build(again))).toEqual(before);
  });

  it('a change to one block changes only its section’s hash, and keeps the ids of the blocks around it', () => {
    const next = structuredClone(doc);
    const b = next.blocks.find((x) => x.id === 'b-fuo-gca')!;
    if (b.type !== 'text') throw new Error('fixture');
    b.content = [{ text: 'Over 50, think of giant cell arteritis first.' }];
    const after = hashes(build(next));
    const changed = Object.keys(before).filter((k) => JSON.stringify(before[k]) !== JSON.stringify(after[k]));
    expect(changed).toEqual(['h-fuo-causes']);
    const ids = (s: ListenScript) => variantAt(s.sections.find((x) => x.id === 'h-fuo-causes')!, null).items.flatMap((i) => ('id' in i && i.block !== 'b-fuo-gca' ? [i.id] : []));
    expect(ids(build(next))).toEqual(ids(build(doc)));
  });

  it('a lexicon edit re-records only the sections whose spoken words it changes', () => {
    const add = (entry: { write: string; say: string; word?: boolean }) => compileLexicon({ version: LISTEN_LEXICON_DATA.version, entries: [...LISTEN_LEXICON_DATA.entries, entry] });
    expect(hashes(build(doc, { lex: add({ write: 'zzqx', say: 'nothing' }) }))).toEqual(before);
    const widal = hashes(build(doc, { lex: add({ write: 'Widal', say: 'Vidal', word: true }) }));
    const changed = Object.keys(before).filter((k) => JSON.stringify(before[k]) !== JSON.stringify(widal[k]));
    expect(changed).toEqual(['h-fuo-india', 'h-fuo-treat']);
  });

  it('checks and media are not recorded, so moving a question does not re-record its section', () => {
    const next = structuredClone(doc);
    const i = next.blocks.findIndex((x) => x.id === 'b-fuo-q-pet');
    const [q] = next.blocks.splice(i, 1);
    next.blocks.splice(i + 1, 0, q!);
    expect(hashes(build(next))).toEqual(before);
  });
});

describe('Listen: the phrases and the "Rx" check', () => {
  it('the fixed phrases are one file per voice, with no video prompt (it carries each video’s length)', () => {
    const s = build(pilot('fever-of-unknown-origin'));
    expect(s.phrases.segments.map((x) => x.name)).toEqual(Object.keys(LISTEN_PHRASES));
    expect(s.phrases.segments.find((x) => x.name === 'notRecorded')!.spoken).toBe("This part isn't recorded yet.");
    expect(JSON.stringify(s.phrases)).not.toMatch(/Play its sound/);
    expect(s.phrases.hash).toBe(build(pilot('acute-kidney-injury')).phrases.hash);
  });

  it('lists every place the note writes "Rx", which Listen says "Rex"', () => {
    const doc = structuredClone(pilot('fever-of-unknown-origin'));
    const b = doc.blocks.find((x) => x.id === 'b-fuo-gca')!;
    if (b.type !== 'text') throw new Error('fixture');
    b.content = [{ text: 'Ask Rx when unsure. The dose is not here.' }];
    const s = build(doc);
    expect(rxSaid(doc, s)).toEqual(['b-fuo-gca:1']);
    expect(allItems(s).find((i) => 'id' in i && i.id === 'b-fuo-gca:1')).toMatchObject({ text: 'Ask Rx when unsure.', spoken: 'Ask Rex when unsure.' });
    expect(rxSaid(pilot('fever-of-unknown-origin'), build(pilot('fever-of-unknown-origin')))).toEqual([]);
  });

  it('lists "RX" and "rx" too, and a lesson title our line says (review L2, L3)', () => {
    const doc = structuredClone(pilot('fever-of-unknown-origin'));
    const b = doc.blocks.find((x) => x.id === 'b-fuo-gca')!;
    if (b.type !== 'text') throw new Error('fixture');
    b.content = [{ text: 'Write the RX. Then the rx again. SkillRx is fine.' }];
    const lesson = doc.blocks.find((x) => x.type === 'active-lesson');
    if (lesson?.type === 'active-lesson') lesson.title = 'Rx for FUO';
    const s = build(doc);
    const said = rxSaid(doc, s);
    expect(said).toEqual(expect.arrayContaining(['b-fuo-gca:1', 'b-fuo-gca:2']));
    expect(said).not.toContain('b-fuo-gca:3');
    if (lesson) expect(said).toContain(`${lesson.id}:L1`);
  });
});

describe('Listen: a case never says its answer before the doctor’s turn (review M1)', () => {
  const doc = pilot('diabetic-ketoacidosis');
  const items = allItems(build(doc));
  const cases = doc.blocks.filter((b) => b.type === 'case');

  it('diabetic-ketoacidosis: every reveal is marked, after its check or after the pause line, and nothing else is', () => {
    expect(cases.length).toBeGreaterThan(0);
    let held = 0;
    let paused = 0;
    for (const c of cases) {
      if (c.type !== 'case') continue;
      const xs = items.filter((i) => i.block === c.id);
      for (const step of c.steps) {
        const reveal = xs.filter((i) => i.kind === 'sentence' && i.part === step.id && (i.reveals || i.reveal));
        expect(reveal.length, step.id).toBeGreaterThan(0);
        const first = xs.indexOf(reveal[0]!);
        const before = xs[first - 1]!;
        if (step.questionId) {
          held++;
          expect(before).toMatchObject({ kind: 'check', questionId: step.questionId });
          for (const r of reveal) expect(r).toMatchObject({ reveals: step.questionId });
        } else {
          paused++;
          expect(before).toMatchObject({ kind: 'line', spoken: 'Think about it, then listen on.' });
          for (const r of reveal) expect(r).toMatchObject({ reveal: true });
        }
        // The prompt is not marked: it is said before the doctor's turn, as the reader shows it.
        for (const i of xs) if (i.kind === 'sentence' && i.part === step.id && !reveal.includes(i)) expect(i.reveals ?? i.reveal).toBeUndefined();
      }
    }
    expect(held).toBeGreaterThan(0);
    // "What comes first?" no longer runs straight into "One litre of isotonic crystalloid…".
    const fluid = items.findIndex((i) => i.kind === 'sentence' && i.text.startsWith('One litre of isotonic crystalloid'));
    expect(fluid).toBeGreaterThan(0);
    const it0 = items[fluid]!;
    expect(it0.kind === 'sentence' && (it0.reveals !== undefined || it0.reveal === true)).toBe(true);
    expect(paused + held).toBeGreaterThan(1);
  });
});
