import type { UpdateDocument } from '@skillrx/contracts';
import type { AiService } from '../../ai';
import { describe, expect, it } from 'vitest';
import type { WriteFrom } from '../domain/writing';
import { type Reader, UpdatesWriterService } from './writer.service';

const from: WriteFrom = {
  find: { id: 'f', specialtyId: 'general-medicine', sourceName: 'Lancet', url: 'https://example.org/a', textUrl: null, title: 'A trial of fluids', snippet: '', publishedOn: '2026-12-16', india: false, state: 'chosen', text: null },
  subject: 'Medicine',
  notes: [],
  original: 'Words of the original.',
  sentBack: null,
};
const part = { type: 'para', text: 'This was a trial in adults.', items: null, columns: null, fresh: null, rows: null, idea: null, caption: null, steps: null, value: null, unit: null, bars: null, options: null, right: null };
const words = (say: string) => ({
  worth: true, why: '', kind: 'trial', india: false, title: 'Fluids in small amounts did as well', summary: 'A trial compared small and large amounts of fluid in adults.', change: 'Give a little, then look at the patient again.', heroIdea: 'A drip',
  film: { alt: 'Film: a trial of fluids', scenes: ['ocean', 'ember', 'dusk'].map((look) => ({ look, title: 'A trial', line: 'Two groups.', say, idea: 'Two groups' })) },
  parts: [part, { ...part, text: 'It ended after a year.' }], claims: [{ text: 'In adults', quote: 'a trial in adults' }], notes: [],
});
/** A model that gives these answers to the call for the words, in order, and draws nothing. */
const writer = (...answers: unknown[]) => {
  const asked: string[] = [];
  const structured = async (r: { purpose: string; careful?: boolean }) => {
    asked.push(r.purpose);
    // Words are written with care; choosing and drawing are not.
    expect(!!r.careful).toBe(r.purpose === 'updates.write' || r.purpose === 'updates.mend');
    const value = r.purpose === 'updates.write' || r.purpose === 'updates.mend' ? answers.shift() : undefined;
    return value ? { ok: true, value } : { ok: false, code: 'AI_UNAVAILABLE' };
  };
  return { asked, service: new UpdatesWriterService({ structured, available: true } as unknown as AiService) };
};

const reader = (doubts: string[] = [], seen: (d: UpdateDocument) => void = () => {}): Reader => ({ doubts: async (d) => (seen(d), doubts), unproven: () => 1 });

describe('writing an update', () => {
  it('whose film cannot be drawn keeps the film’s words over a plain picture', async () => {
    const { service } = writer(words('Give a little, and look again.'));
    const got = await service.write(from, null, reader());
    expect(got.kind === 'written' && got.document.film?.scenes.map((s) => s.layers[0]!.id)).toEqual(['card', 'card', 'card']);
  });
  it('whose film’s words are refused, and then no answer, goes without a film', async () => {
    const { service, asked } = writer(words('word '.repeat(60)));
    const got = await service.write(from, null, reader());
    expect(got).toMatchObject({ kind: 'written', document: { title: 'Fluids in small amounts did as well' } });
    expect(got.kind === 'written' && got.document.film).toBeUndefined();
    expect(asked).not.toContain('updates.film');
  });
  it('mends once what the reader would not sign, steps too, before anything is drawn', async () => {
    const steps = [{ title: 'First', line: 'Give a little' }, { title: 'Then', line: 'Look again' }];
    const flat = words('Give a little, and look again.');
    const first = { ...flat, parts: [...flat.parts, { ...flat.parts[0]!, type: 'animation', text: null, idea: 'A drip', steps }] };
    const { service, asked } = writer(first, { ...first, summary: 'A trial compared two amounts of fluid in adults.' });
    const read: string[] = [];
    const got = await service.write(from, null, reader(['"small and large": not said'], (d) => read.push(JSON.stringify(d), asked.join())));
    expect(got).toMatchObject({ kind: 'written', document: { summary: 'A trial compared two amounts of fluid in adults.' } });
    expect(read[0]).toContain('Look again');
    expect(read[1]).toBe('updates.write');
    expect(asked.slice(0, 2)).toEqual(['updates.write', 'updates.mend']);
  });
  it('mends an update without its film; a mend that proves less, or cannot be used, is dropped', async () => {
    const long = words('word '.repeat(60));
    const was = 'A trial compared small and large amounts of fluid in adults.';
    const filmless = await writer(long, undefined, { ...long, summary: 'Two amounts of fluid were compared.' }).service.write(from, null, reader(['x']));
    expect(filmless).toMatchObject({ kind: 'written', document: { summary: 'Two amounts of fluid were compared.' } });
    const good = words('Give a little, and look again.');
    const worse = await writer(good, { ...good, summary: 'It cut deaths by 40%.' }).service.write(from, null, { doubts: async () => ['x'], unproven: (d) => (d.summary.includes('40') ? 2 : 1) });
    expect(worse).toMatchObject({ document: { summary: was } });
    const claimed = { ...good, claims: [1, 2, 3].map((i) => ({ text: `Fact ${'x'.repeat(i)}`, quote: 'a trial in adults' })) };
    expect(await writer(claimed, { ...good, summary: 'Two of its sources are gone.' }).service.write(from, null, reader(['x']))).toMatchObject({ document: { summary: was } });
    expect(await writer(good, { ...long, summary: 'Its film is gone.' }).service.write(from, null, reader(['x']))).toMatchObject({ document: { summary: was } });
    expect(await writer(good, { ...good, summary: 'x'.repeat(400) }).service.write(from, null, reader(['x']))).toMatchObject({ document: { summary: was } });
  });
});
