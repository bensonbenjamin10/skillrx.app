import { describe, expect, it } from 'vitest';
import { correctUpdate, UpdateCorrection } from './update-correction';
import { UpdateDocument } from './update-doc';
import { FilmLayer } from './update-film';

const layer = (id: string, say: string) => FilmLayer.parse({ id, enter: 'pop', shapes: [{ kind: 'text', x: 200, y: 100, say, size: 60 }] });
const scene = (title: string) => ({ look: 'ocean' as const, title, line: 'Two groups.', say: 'Two groups were compared for a year.', layers: [layer('a', '92%'), layer('b', 'SBRT')] });
const live = UpdateDocument.parse({
  schemaVersion: 1, slug: 'a-trial', kind: 'trial', india: false, specialties: ['radiation-oncology'], title: 'A trial of two treatments', summary: 'Two treatments were compared in adults.', change: 'Consider the second when the first cannot be done.',
  source: { name: 'Lancet', title: 'A trial', url: 'https://example.org/a', publishedOn: '2026-12-16' },
  hero: { w: 340, h: 190, ground: 'tealTint', alt: 'Drawing: a page', layers: [{ id: 'p', shapes: [{ kind: 'rect', x: 1, y: 1, w: 9, h: 9 }] }] },
  film: { alt: 'Film: a trial', scenes: [scene('First'), scene('Second'), scene('Third')] },
  blocks: [{ type: 'heading', id: 'b1', text: 'Local control' }, { type: 'para', id: 'b2', text: 'It was a trial.' }],
  notes: [], claims: [{ id: 'c1', text: 'In adults', quote: 'a trial in adults', url: 'https://example.org/a', sourceName: 'Lancet' }],
});
const fix = (o: object) => UpdateCorrection.parse({ slug: 'a-trial', corrects: 'a'.repeat(64), why: 'The endpoint was named wrongly.', ...o });

describe('a correction', () => {
  it('changes what it names and nothing else', () => {
    const got = correctUpdate(live, fix({ summary: 'Two treatments did as well as each other.', blocks: [{ type: 'heading', id: 'b1', text: 'Progression-free survival' }], scenes: [{ scene: 2, line: 'Nothing died.', replace: [layer('b', 'RFA')] }] }))!;
    expect(got.film!.scenes[1]).toEqual({ ...live.film!.scenes[1], line: 'Nothing died.', layers: [layer('a', '92%'), layer('b', 'RFA')] });
    expect(got).toEqual({ ...live, summary: 'Two treatments did as well as each other.', blocks: [{ type: 'heading', id: 'b1', text: 'Progression-free survival' }, live.blocks[1]], film: { ...live.film, scenes: [live.film!.scenes[0], got.film!.scenes[1], live.film!.scenes[2]] } });
  });
  it('is nothing when it names what is not there, or breaks the update', () => {
    expect(correctUpdate(live, fix({ blocks: [{ type: 'heading', id: 'b9', text: 'Elsewhere' }] }))).toBeNull();
    expect(correctUpdate(live, fix({ scenes: [{ scene: 5, line: 'Not there.' }] }))).toBeNull();
    expect(correctUpdate(live, fix({ scenes: [{ scene: 1, replace: [layer('z', 'x')] }] }))).toBeNull();
    expect(correctUpdate(live, fix({ summary: 'x'.repeat(300) }))).toBeNull();
  });
});
