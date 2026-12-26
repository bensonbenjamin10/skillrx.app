import { describe, expect, it, vi } from 'vitest';
import { CatalogueService } from '../../curriculum';
import type { PlanSources } from './plan-sources.service';
import { PUBLIC_NOTES_HOLD_MS, PublicNotesService } from './public-notes.service';

const service = (books: PlanSources['books']) => new PublicNotesService({ books } as unknown as PlanSources, new CatalogueService({ STAGES_OPEN: ['mbbs', 'pg', 'resident', 'practice'] }));

describe('the public notes list is read once a minute, however many ask', () => {
  it('holds the list, then reads again', async () => {
    const books = vi.fn(async () => []);
    const s = service(books);
    const at = 1_000;
    await Promise.all([s.list(at), s.list(at), s.list(at + PUBLIC_NOTES_HOLD_MS - 1)]);
    const once = books.mock.calls.length;
    expect(once).toBe(new CatalogueService({ STAGES_OPEN: ['mbbs', 'pg', 'resident', 'practice'] }).options().specialties.length);
    await s.list(at + PUBLIC_NOTES_HOLD_MS);
    expect(books).toHaveBeenCalledTimes(once * 2);
  });

  it('a read that fails is not held', async () => {
    let down = true;
    const s = service(async () => {
      if (down) throw new Error('down');
      return [];
    });
    await expect(s.list(1_000)).rejects.toThrow('down');
    down = false;
    expect(await s.list(1_001)).toEqual({ subjects: [] });
  });
});
