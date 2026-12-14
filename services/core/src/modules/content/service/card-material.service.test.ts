import { describe, expect, it } from 'vitest';
import type { Topics } from '../repository/topics';
import { CardMaterialService } from './card-material.service';

const block = (id: string, segments?: string[]) => ({ id, type: 'pearl', content: [], ...(segments ? { segments } : {}) });
const card = (id: string, sourceBlockId: string) => ({ id, front: [], back: [], sourceBlockId, kind: 'manual' });
const live = (signOff: object | null = {}) => ({
  slug: 'fuo',
  version: { version: 3, signOff },
  document: {
    topic: { title: 'Fever of unknown origin', segments: [{ segment: 'resident', minutes: 12 }, { segment: 'pg', minutes: 8 }] },
    blocks: [block('b-all'), block('b-pg', ['pg']), block('b-both', ['resident', 'pg'])],
    questions: [{ id: 'q1' }],
    cards: [card('c-all', 'b-all'), card('c-pg', 'b-pg')],
  },
});
const make = (found: object | null) => new CardMaterialService({ live: async () => found } as unknown as Topics);
const ids = (m: { blocks: Array<{ id: string }>; cards: Array<{ id: string }> } | null) => m && [m.blocks.map((b) => b.id), m.cards.map((c) => c.id)];
const WHOLE = [['b-all', 'b-pg', 'b-both'], ['c-all', 'c-pg']];

describe('CardMaterialService.material', () => {
  it('with no reader it is the whole live note: a card already made is shown from it', async () => {
    const m = await make(live()).material('fuo');
    expect(m).toMatchObject({ slug: 'fuo', version: 3, title: 'Fever of unknown origin', questions: [{ id: 'q1' }] });
    expect(ids(m)).toEqual(WHOLE);
  });

  it('for a doctor the note serves: only the blocks of her depth, and the written cards made from them', async () => {
    expect(ids(await make(live()).material('fuo', { segment: 'resident' }))).toEqual([['b-all', 'b-both'], ['c-all']]);
    expect(ids(await make(live()).material('fuo', { segment: 'pg' }))).toEqual(WHOLE);
  });

  it('a doctor the note does not serve, or with no depth yet, reads every block', async () => {
    for (const segment of ['practice', null]) expect(ids(await make(live()).material('fuo', { segment }))).toEqual(WHOLE);
  });

  it('a note that is not live, or not signed off, offers nothing at any depth', async () => {
    expect(await make(null).material('fuo', { segment: 'pg' })).toBeNull();
    expect(await make(live(null)).material('fuo', { segment: 'pg' })).toBeNull();
  });
});
