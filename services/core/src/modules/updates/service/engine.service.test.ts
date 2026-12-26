import { describe, expect, it, vi } from 'vitest';
import type { StoredFind } from '../domain/model';
import { UpdatesDraftingService } from './drafting.service';
import { UpdatesEngineService } from './engine.service';

const find = (n: number): StoredFind => ({ id: `f${n}`, specialtyId: 'paediatrics', sourceName: 'WHO', url: `https://example.org/${n}`, textUrl: null, title: `Document ${n}`, snippet: '', publishedOn: '2026-12-20', india: false, state: 'new', text: null });

/** An engine over five new documents, whose chooser takes the first two it is shown; `shut` are the ones no server gives us. */
const day = async (shut: string[], answers = 9, faulty = '') => {
  const offered: string[][] = [];
  const told: string[][] = [];
  const settled: Array<[string, string]> = [];
  let end: { state: string; written: number; note: string } | null = null;
  const finds = {
    claimDay: async () => 'run', renewDay: async () => true, keep: async () => 5, undecided: async () => [1, 2, 3, 4, 5].map(find),
    settle: async (id: string, to: { state: string }) => void settled.push([id, to.state]),
    take: async () => true, caughtUp: async () => new Set(), pass: async (ids: string[]) => ids.forEach((id) => settled.push([id, 'skipped'])),
    endDay: async (_: string, e: typeof end) => void (end = e),
  };
  const writer = {
    available: true,
    choose: async (_: string, rest: StoredFind[], titles: string[]) => (offered.push(rest.map((f) => f.id)), told.push([...titles]), offered.length > answers ? null : rest.slice(0, 2).map((f) => ({ find: f, why: 'Changes care' }))),
    write: async (w: { find: StoredFind }) => w.find.id === faulty ? Promise.reject(new Error('fault')) : ({ kind: 'written', document: { slug: w.find.id } }),
  };
  const articles = { list: async () => [], saveDraft: async () => ({ slug: 's' }) } as never;
  const catalogue = { specialty: () => ({}), subject: () => 'Paediatrics' } as never;
  const drafting = new UpdatesDraftingService(
    finds as never, articles, { read: async (u: string) => (shut.some((id) => u.endsWith(`/${id.slice(1)}`)) ? null : 'Words') } as never,
    writer as never, { second: async () => [], first: () => [] } as never, catalogue, { liveMaps: async () => [] } as never, { touchUp: async (r: object) => ({ ...r, tried: true }) } as never,
  );
  const engine = new UpdatesEngineService(finds as never, articles, { latest: async () => ({ items: [], silent: [] }) } as never, writer as never, drafting, catalogue, { UPDATES_ENGINE_ENABLED: true } as never);
  await engine.start('paediatrics');
  await engine.idle();
  const as = (state: string) => settled.filter(([, s]) => s === state).map(([id]) => id);
  return { offered, told, failed: as('failed'), written: as('written'), skipped: as('skipped'), end: end! };
};

describe('the engine’s day', () => {
  it('writes the two chosen, and asks once', async () => {
    const d = await day([]);
    expect(d.offered).toHaveLength(1);
    expect(d.written).toEqual(['f1', 'f2']);
    expect(d.end).toMatchObject({ state: 'done', written: 2, note: 'Chose 2 of 5.' });
  });
  it('gives the place of a document it cannot open to the next best one, and never writes more than two', async () => {
    const d = await day(['f1']);
    expect(d.offered).toEqual([['f1', 'f2', 'f3', 'f4', 'f5'], ['f3', 'f4', 'f5']]);
    expect(d.written).toEqual(['f2', 'f3']);
    expect(d.skipped).toEqual(['f4', 'f5']);
    expect(d.told[1]).toEqual(['Document 2']); // not the one it could not open
    expect(d.end.note).toBe('Chose 3 of 5. 1 could not be opened.');
  });
  it('does so once a day, and keeps what it wrote when the model does not answer the second time', async () => {
    expect(await day(['f1', 'f2', 'f3', 'f4'])).toMatchObject({ offered: { length: 2 }, written: [], end: { state: 'done' } });
    expect((await day(['f1', 'f2'])).written).toEqual(['f3', 'f4']);
    // Nobody passed the others over, so they are offered again tomorrow.
    expect(await day(['f1'], 1)).toMatchObject({ written: ['f2'], skipped: [], end: { state: 'done', written: 1, note: expect.stringContaining('did not answer when asked for others') } });
  });
  it('goes on with the next when one document goes wrong', async () => {
    expect(await day([], 9, 'f1')).toMatchObject({ failed: ['f1'], written: ['f2'], end: { state: 'done', written: 1 } });
  });
  it('says it is still at work every minute while it waits, and not after', async () => {
    vi.useFakeTimers();
    try {
      const renewed = vi.fn(async () => true);
      let answer = (_: { items: never[]; silent: never[] }) => {};
      const engine = new UpdatesEngineService(
        { claimDay: async () => 'run', renewDay: renewed, keep: async () => 0, undecided: async () => [], endDay: async () => undefined } as never,
        { list: async () => [] } as never, { latest: () => new Promise((r) => (answer = r)) } as never, { available: true } as never, { notes: async () => [] } as never,
        { specialty: () => ({}) } as never, { UPDATES_ENGINE_ENABLED: true } as never,
      );
      await engine.start('paediatrics');
      await vi.advanceTimersByTimeAsync(3 * 60_000);
      expect(renewed).toHaveBeenCalledTimes(3);
      answer({ items: [], silent: [] });
      await engine.idle();
      const calls = renewed.mock.calls.length;
      await vi.advanceTimersByTimeAsync(5 * 60_000);
      expect(renewed).toHaveBeenCalledTimes(calls);
    } finally {
      vi.useRealTimers();
    }
  });
});
