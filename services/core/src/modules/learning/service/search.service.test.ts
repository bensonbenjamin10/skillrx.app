import type { SearchBody } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import type { Env } from '../../../config/env';
import type { EmbeddingService } from '../../ai';
import type { SavedWithin, SearchReadService } from '../../content';
import type { Attempts } from '../repository/attempts';
import type { Saved, StoredItem } from '../repository/saved';
import { SearchService } from './search.service';

const item = (doctorId: string, kind: StoredItem['kind'], topicSlug: string, anchorId: string) => ({ doctorId, kind, topicSlug, anchorId }) as StoredItem;
const stored = [item('me', 'section', 'ie', 'h-duke'), item('me', 'section', 'fuo', ''), item('me', 'question', 'ie', 'q1'), item('other', 'section', 'ie', 'h-treat')];

/** The service with its reads, the model and the saved list faked; what each was asked is kept. */
type Answer = { topicSlug: string; questionId: string; correct: boolean; answeredAt: Date };
const make = (
  saved: (within: SavedWithin) => object = () => ({ state: 'ok', items: [], next: null, meaningFailed: false, partial: false }),
  more: { questions?: object[]; countedIn?: (slugs: readonly string[]) => Promise<Answer[]> } = {},
) => {
  const asked = { within: [] as SavedWithin[], embedded: 0, notes: 0, answers: [] as string[][] };
  const section = async () => (asked.notes++, { state: 'no_match', items: [], next: null, meaningFailed: false });
  const reads = { bookTitle: async () => 'Harrison’s 21e', notes: section, questions: more.questions ? async () => ({ state: 'ok', items: more.questions, next: null, meaningFailed: false }) : section, saved: async (...a: unknown[]) => (asked.within.push(a[4] as SavedWithin), saved(a[4] as SavedWithin)) } as unknown as SearchReadService;
  const embeddings = { query: async () => (asked.embedded++, { ok: true, vector: [1], model: 'm' }) } as unknown as EmbeddingService;
  const study = { studyOf: async () => ({ specialtyId: 'general-medicine', segment: null, residencyYear: null }) };
  const savedItems = { items: async (doctorId: string) => stored.filter((i) => i.doctorId === doctorId) } as unknown as Saved;
  const attempts = { countedIn: async (_d: string, slugs: readonly string[]) => (asked.answers.push([...slugs]), (more.countedIn ?? (async () => []))(slugs)) } as unknown as Attempts;
  return { asked, s: new SearchService(reads, embeddings, study, savedItems, attempts, { GEMINI_EMBED_MODEL: 'm' } as Env) };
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

describe('where she stands on a question found (design pass on the Search screen, 14 Dec 2026)', () => {
  const q = (slug: string, questionId: string) => ({ topic: { slug, title: 'T' }, questionId, block: null, section: null, excerpt: 'Which test first?', matches: [], matchedBy: 'keyword', standing: 'notTried' });
  const at = (slug: string, questionId: string, correct: boolean, day: number): Answer => ({ topicSlug: slug, questionId, correct, answeredAt: new Date(Date.UTC(2026, 11, day)) });
  const standing = (r: { questions?: { items: Array<{ questionId: string; standing?: string }> } }) => r.questions!.items.map((h) => `${h.questionId}=${h.standing}`);

  it('her latest counted answer, by Saved’s rule; a question she has not answered says so; one read for the notes found', async () => {
    const found = [q('fuo', 'q1'), q('fuo', 'q2'), q('ie', 'q1'), q('ie', 'q9')];
    const { asked, s } = make(undefined, { questions: found, countedIn: async () => [at('fuo', 'q1', true, 1), at('fuo', 'q1', false, 5), at('fuo', 'q2', true, 2), at('ie', 'q1', true, 3)] });
    expect(standing(await s.search('me', body('questions')))).toEqual(['q1=wrong', 'q2=right', 'q1=right', 'q9=notTried']);
    expect(asked.answers).toEqual([['fuo', 'ie']]);
    // What content answered is not changed under it.
    expect(found.every((h) => h.standing === 'notTried')).toBe(true);
  });

  it('inside Saved a question row carries it too, and a note row is left as it is', async () => {
    const items = [{ kind: 'question', ...q('ie', 'q1') }, { kind: 'note', topic: { slug: 'ie', title: 'T' }, anchor: { block: 'b1', part: null } }];
    const { s } = make(() => ({ state: 'ok', items, next: null, meaningFailed: false, partial: false }), { countedIn: async () => [at('ie', 'q1', false, 1)] });
    const r = (await s.search('me', body('saved'))) as { saved: { items: Array<Record<string, unknown>> } };
    expect(r.saved.items).toEqual([{ ...items[0], standing: 'wrong' }, items[1]]);
  });

  it('no question found reads no answers; a read that fails costs only the standing', async () => {
    const none = make();
    await none.s.search('me', body('all'));
    expect(none.asked.answers).toEqual([]);
    const down = make(undefined, { questions: [q('fuo', 'q1')], countedIn: async () => Promise.reject(new Error('db down')) });
    expect(await down.s.search('me', body('questions'))).toMatchObject({ questions: { state: 'ok', items: [{ questionId: 'q1', standing: 'notTried' }] } });
  });
});
