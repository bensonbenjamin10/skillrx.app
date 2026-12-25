import type { AiService } from '../../ai';
import { describe, expect, it } from 'vitest';
import type { WriteFrom } from '../domain/writing';
import { UpdatesWriterService } from './writer.service';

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
  const structured = async (r: { purpose: string }) => {
    asked.push(r.purpose);
    const value = r.purpose === 'updates.write' ? answers.shift() : undefined;
    return value ? { ok: true, value } : { ok: false, code: 'AI_UNAVAILABLE' };
  };
  return { asked, service: new UpdatesWriterService({ structured, available: true } as unknown as AiService) };
};

describe('writing an update', () => {
  it('whose film cannot be drawn keeps the film’s words over a plain picture', async () => {
    const { service } = writer(words('Give a little, and look again.'));
    const got = await service.write(from, null);
    expect(got.kind === 'written' && got.document.film?.scenes.map((s) => s.layers[0]!.id)).toEqual(['card', 'card', 'card']);
  });
  it('whose film’s words are refused, and then no answer, goes without a film', async () => {
    const { service, asked } = writer(words('word '.repeat(60)));
    const got = await service.write(from, null);
    expect(got).toMatchObject({ kind: 'written', document: { title: 'Fluids in small amounts did as well' } });
    expect(got.kind === 'written' && got.document.film).toBeUndefined();
    expect(asked).not.toContain('updates.film');
  });
});
