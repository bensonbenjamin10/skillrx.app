import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { UpdateDocument, updateLines } from './update-doc';
import { changesBetween, rewordUpdate, updatePlaces } from './update-places';

const dir = new URL('../../../content/updates/', import.meta.url);
const docs = readdirSync(dir)
  .filter((f) => f.endsWith('.json') && !f.endsWith('.correction.json'))
  .map((f) => UpdateDocument.parse(JSON.parse(readFileSync(new URL(f, dir), 'utf8'))));

describe('the places of an update', () => {
  it('leave out no words the check reads, each has its own address, and each may be as long as it says', () => {
    expect(docs.length).toBeGreaterThan(0);
    for (const d of docs) {
      const places = updatePlaces(d);
      expect(new Set(places.map((p) => p.at)).size).toBe(places.length);
      for (const l of updateLines(d)) expect(places.some((p) => l.words.includes(p.words)), l.words).toBe(true);
      // All of them in one save, each with words of its own: the whole update is read once, however many places it has.
      const long = places.filter((x) => !/shown$|value$/.test(x.at)).map((p, i) => ({ at: p.at, words: `${i}`.padEnd(p.max, 'x') }));
      const res = rewordUpdate(d, long);
      expect(res.ok || res.why).toBe(true);
      for (const l of long) expect(rewordUpdate(d, [{ at: l.at, words: `${l.words}x` }]).ok, l.at).toBe(false);
    }
  });
  it('take new words, say what stands in the way, and leave the update as it was', () => {
    const d = docs[0]!;
    const before = JSON.stringify(d);
    const res = rewordUpdate(d, [{ at: 'summary', words: 'A summary that a doctor wrote again.' }]);
    expect(res).toMatchObject({ ok: true, document: { summary: 'A summary that a doctor wrote again.' } });
    expect(JSON.stringify(d)).toBe(before);
    expect(rewordUpdate(d, [{ at: 'title', words: 'x' }])).toEqual({ ok: false, why: 'Title: too short. A few words must stay.' });
    expect(rewordUpdate(d, [{ at: 'change', words: 'Give it early — always, to every patient.' }])).toMatchObject({ ok: false, why: expect.stringContaining('What changes for you: plain words') });
    // Two answers may trade places in one save, though either alone would stand there twice.
    const quiz = docs.flatMap((x) => x.blocks.flatMap((b) => (b.type === 'check' ? [{ x, b }] : [])))[0]!;
    const [one, two] = quiz.b.options as [string, string];
    expect(rewordUpdate(quiz.x, [{ at: `${quiz.b.id}.option.1`, words: two }, { at: `${quiz.b.id}.option.2`, words: one }]).ok).toBe(true);
    expect(rewordUpdate(d, [{ at: 'summary', words: 'A summary that a doctor wrote again.' }, { at: 'title', words: 'x' }])).toEqual({ ok: false, why: 'Title: too short. A few words must stay.' });
    expect(rewordUpdate(d, [{ at: 'b999', words: 'x' }]).ok).toBe(false);
  });
  it('draw a bar as long as its new number', () => {
    const [d, bar] = docs.flatMap((x) => updatePlaces(x).flatMap((p) => (p.at.endsWith('.shown') ? [[x, p] as const] : [])))[0]!;
    const res = rewordUpdate(d, [{ at: bar.at, words: '12.5%' }]);
    expect(res.ok && res.document.blocks.flatMap((b) => (b.type === 'chart' ? b.bars.map((x) => x.value) : []))).toContain(12.5);
  });
});

describe('what changed between two versions', () => {
  const d = docs[0]!;
  it('is told place by place, for the words a doctor sees', () => {
    const res = rewordUpdate(d, [{ at: 'change', words: 'Something else changes for you now.' }, { at: 'hero.alt', words: 'Drawing: another one' }]);
    expect(changesBetween(d, (res as { document: UpdateDocument }).document)).toEqual([{ where: 'What changes for you', was: d.change, now: 'Something else changes for you now.' }]);
    expect(changesBetween(d, d)).toEqual([]);
  });
  it('does not take a line for its neighbour when one was put in, and tells a part that went', () => {
    const list = docs.flatMap((x) => x.blocks.flatMap((b) => (b.type === 'list' && b.items.length < 8 ? [{ x, b }] : [])))[0]!;
    const more = { ...list.x, blocks: list.x.blocks.map((b) => (b.id === list.b.id ? { ...list.b, items: ['A new first line.', ...list.b.items] } : b)) };
    expect(changesBetween(list.x, more)).toEqual([{ where: 'List', was: '', now: 'A new first line.' }]);
    expect(changesBetween(more, list.x)).toEqual([{ where: 'List', was: 'A new first line.', now: '' }]);
    const head = d.blocks.find((b) => b.type === 'heading')!;
    expect(changesBetween(d, { ...d, blocks: d.blocks.filter((b) => b !== head) })).toEqual([{ where: 'Heading', was: head.text, now: '' }]);
  });
  it('is left to the doctor’s own line when it is another update altogether', () => {
    const many = updatePlaces(d).filter((p) => p.shown && p.max > 60).slice(0, 14);
    const res = rewordUpdate(d, many.map((p, i) => ({ at: p.at, words: `Another line, number ${i}` })));
    expect(many.length).toBe(14);
    expect(changesBetween(d, (res as { document: UpdateDocument }).document)).toEqual([]);
  });
});
