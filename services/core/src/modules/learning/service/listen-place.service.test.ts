import { describe, expect, it } from 'vitest';
import { AppError } from '../../../platform/errors';
import type { ReadingGate } from '../../../platform/reading';
import type { ListenOutlineService } from '../../content';
import type { ListenOutline, StoredListenPlace } from '../domain/listen-place';
import type { AnswerKey, StoredPosition } from '../domain/model';
import type { ListenPlaces } from '../repository/listen-places';
import type { Positions } from '../repository/positions';
import { ListenPlaceService } from './listen-place.service';

/** PR 195 review fixes, on fakes: a script built for another version (L4), spoken answers while it is built (L1), Finish's end (M2). */

const key = { version: 2, blockIds: ['h1', 'b1', 'b2', 'b3'], sectionIds: ['h1'] } as unknown as AnswerKey;
const outline = (version = 2): ListenOutline => ({
  version,
  sections: [{ id: 'h1', title: 'One', said: [{ id: 'h1:1', block: 'h1' }, { id: 'b1:1', block: 'b1' }, { id: 'b3:1', block: 'b3' }] }],
  checks: ['q1'],
});
const T = new Date('2026-12-14T08:00:00Z');

function service(o: ListenOutline | null, opts: { place?: StoredListenPlace; position?: StoredPosition; refuse?: boolean } = {}) {
  let place = opts.place ?? null;
  let position = opts.position ?? null;
  const ends: string[] = [];
  const places: ListenPlaces = {
    find: async () => place,
    all: async () => (place ? [{ topicSlug: 's', place }] : []),
    save: async (_d, _s, p) => (place = p),
    end: async (_d, _s, _v, sentenceId, now) => {
      ends.push(sentenceId);
      if (place) place = { ...place, finishedAt: now };
    },
  };
  const positions: Positions = {
    find: async () => position,
    places: async () => [],
    save: async (_d, _s, p) => (position = p),
    reach: async (_d, _s, furthestBlockId, furthestAt) => {
      position = { ...position!, furthestBlockId, furthestAt };
    },
  };
  const gate = {
    record: async () => {
      if (opts.refuse) throw new AppError('METER_LIMIT', 'stop');
      return { metered: true };
    },
  } as unknown as ReadingGate;
  const outlines = { outline: async () => o } as unknown as ListenOutlineService;
  return { svc: new ListenPlaceService(places, positions, gate, outlines), ends, get: () => ({ place, position }) };
}

const atLast: StoredListenPlace = { topicVersion: 2, sectionId: 'h1', sentenceId: 'b3:1', voice: 'standard', at: T, finishedAt: null };
const behind: StoredPosition = { blockId: 'h1', topicVersion: 2, at: T, furthestBlockId: 'b1', furthestAt: T };

describe('ListenPlaceService (PR 195 review fixes)', () => {
  it('L4: a script built for another version than the key is "not ready" (404, retry), nothing written', async () => {
    const { svc, get } = service(outline(3));
    const body = { sectionId: 'h1', sentenceId: 'b1:1', voice: 'standard', at: T.toISOString(), sentAt: T.toISOString() } as const;
    await expect(svc.save('d', 's', key, body, T)).rejects.toMatchObject({ code: 'NOT_FOUND' });
    expect(get().place).toBeNull();
  });

  it('L1: while the live script is not built (or is another version’s), a graded spoken answer is taken; built, only its checks', async () => {
    expect(await service(null).svc.spokenCheck('d', 's', 2, 'q9')).toBe(true);
    expect(await service(outline(1)).svc.spokenCheck('d', 's', 2, 'q9')).toBe(true);
    expect(await service(outline()).svc.spokenCheck('d', 's', 2, 'q9')).toBe(false);
    expect(await service(outline()).svc.spokenCheck('d', 's', 2, 'q1')).toBe(true);
  });

  it('M2: Finish takes a stored last-sentence place as the end once the reach clock gets there, and keeps it', async () => {
    const f = service(outline(), { place: atLast, position: behind });
    // b1 → b3 is two blocks: 20 s on the reach clock.
    expect(await f.svc.ended('d', 's', key, new Date(T.getTime() + 10_000))).toBe(false);
    expect(f.ends).toEqual([]);
    expect(await f.svc.ended('d', 's', key, new Date(T.getTime() + 20_000))).toBe(true);
    expect(f.ends).toEqual(['b3:1']);
    expect(f.get().position?.furthestBlockId).toBe('b3');
    expect(f.get().place?.finishedAt).not.toBeNull();
  });

  it('M2: not the last sentence, another version, a stale script, or the meter’s stop: not the end', async () => {
    const later = new Date(T.getTime() + 60_000);
    expect(await service(outline(), { place: { ...atLast, sentenceId: 'b1:1' }, position: behind }).svc.ended('d', 's', key, later)).toBe(false);
    expect(await service(outline(), { place: { ...atLast, topicVersion: 1 }, position: behind }).svc.ended('d', 's', key, later)).toBe(false);
    expect(await service(outline(3), { place: atLast, position: behind }).svc.ended('d', 's', key, later)).toBe(false);
    expect(await service(outline(), { place: atLast, position: behind, refuse: true }).svc.ended('d', 's', key, later)).toBe(false);
    // Already accepted: no clock asked.
    expect(await service(null, { place: { ...atLast, finishedAt: T } }).svc.ended('d', 's', key, T)).toBe(true);
  });
});
