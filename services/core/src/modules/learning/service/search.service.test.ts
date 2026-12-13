import type { SearchBody } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import type { Env } from '../../../config/env';
import type { EmbeddingService } from '../../ai';
import type { SavedWithin, SearchReadService } from '../../content';
import type { Saved, StoredItem } from '../repository/saved';
import { SearchService } from './search.service';

const item = (doctorId: string, kind: StoredItem['kind'], topicSlug: string, anchorId: string) => ({ doctorId, kind, topicSlug, anchorId }) as StoredItem;
const stored = [item('me', 'section', 'ie', 'h-duke'), item('me', 'section', 'fuo', ''), item('me', 'question', 'ie', 'q1'), item('other', 'section', 'ie', 'h-treat')];

/** The service with its reads, the model and the saved list faked; what each was asked is kept. */
const make = (saved: (within: SavedWithin) => object = () => ({ state: 'ok', items: [], next: null, meaningFailed: false, partial: false })) => {
  const asked = { within: [] as SavedWithin[], embedded: 0, notes: 0 };
  const section = async () => (asked.notes++, { state: 'no_match', items: [], next: null, meaningFailed: false });
  const reads = { bookTitle: async () => 'Harrison’s 21e', notes: section, questions: section, saved: async (...a: unknown[]) => (asked.within.push(a[4] as SavedWithin), saved(a[4] as SavedWithin)) } as unknown as SearchReadService;
  const embeddings = { query: async () => (asked.embedded++, { ok: true, vector: [1], model: 'm' }) } as unknown as EmbeddingService;
  const study = { studyOf: async () => ({ specialtyId: 'general-medicine', segment: null }) };
  const savedItems = { items: async (doctorId: string) => stored.filter((i) => i.doctorId === doctorId) } as unknown as Saved;
  return { asked, s: new SearchService(reads, embeddings, study, savedItems, { GEMINI_EMBED_MODEL: 'm' } as Env) };
};
const body = (scope: SearchBody['scope']): SearchBody => ({ q: 'duke criteria', scope });

describe('search inside what a doctor saved (R1-22)', () => {
  it('builds the pairs to search within from the doctor’s items, by kind', async () => {
    const { asked, s } = make();
    expect(await s.search('me', body('saved'))).toEqual({ book: 'Harrison’s 21e', degraded: false, saved: { state: 'ok', items: [], next: null, partial: false } });
    expect(asked.within).toEqual([{ sections: [{ slug: 'ie', id: 'h-duke' }, { slug: 'fuo', id: '' }], questions: [{ slug: 'ie', id: 'q1' }] }]);
    expect(asked.notes).toBe(0);
  });
  it('with nothing saved there is nothing to search: no model call, no read', async () => {
    const { asked, s } = make();
    expect(await s.search('nobody', body('saved'))).toEqual({ book: 'Harrison’s 21e', degraded: false, saved: { state: 'no_match', items: [], next: null, partial: false } });
    expect([asked.embedded, asked.within.length]).toEqual([0, 0]);
  });
  it('a list that is short because one kind could not be searched says so itself; “degraded” stays for keywords only', async () => {
    const { s } = make(() => ({ state: 'ok', items: [], next: null, meaningFailed: false, partial: true }));
    expect(await s.search('me', body('saved'))).toMatchObject({ degraded: false, saved: { partial: true } });
    const words = make(() => ({ state: 'ok', items: [], next: null, meaningFailed: true, partial: false }));
    expect(await words.s.search('me', body('saved'))).toMatchObject({ degraded: true, saved: { partial: false } });
  });
  it('“all” previews notes and questions and leaves saved out; concepts are not built', async () => {
    const { asked, s } = make();
    const all = await s.search('me', body('all'));
    expect(Object.keys(all).sort()).toEqual(['book', 'concepts', 'degraded', 'notes', 'questions']);
    expect(asked.within).toEqual([]);
    expect(await s.search('me', body('concepts'))).toEqual({ book: 'Harrison’s 21e', degraded: false, concepts: { state: 'unavailable', items: [], next: null } });
  });
});
