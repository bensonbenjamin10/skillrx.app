import { describe, expect, it } from 'vitest';
import { routes } from './index';
import { AddWatchLaterBody, UndoWatchLaterBody, WATCH_LATER_MAX, watchLaterRoutes, WatchLaterItem } from './watch-later';

const id = '6f1c1a3e-8d1b-4c2e-9a77-0b5f3c2d1e4f';

describe('Watch later contracts (R1-25 P6)', () => {
  it('an add is the app id of the add and where it came from', () => {
    expect(AddWatchLaterBody.parse({ id: id.toUpperCase(), source: 'listen' })).toEqual({ id, source: 'listen' });
    expect(AddWatchLaterBody.safeParse({ id, source: 'auto' }).success).toBe(false);
    expect(AddWatchLaterBody.safeParse({ id: '00000000-0000-0000-0000-000000000000', source: 'tap' }).success).toBe(false);
    expect(AddWatchLaterBody.safeParse({ id, source: 'tap', extra: 1 }).success).toBe(false);
    expect(UndoWatchLaterBody.safeParse({ id }).success).toBe(true);
  });
  it('an item is a video or a lesson in one of four states', () => {
    const item = { blockId: 'b-video', kind: 'video', title: 'MR murmur', durationSec: 68, source: 'listen', state: 'waiting', gone: false, version: 1, addedAt: '2026-12-14T08:00:00.000Z', watchedAt: null };
    expect(WatchLaterItem.parse(item)).toEqual(item);
    expect(WatchLaterItem.safeParse({ ...item, kind: 'image' }).success).toBe(false);
    expect(WatchLaterItem.safeParse({ ...item, state: 'deleted' }).success).toBe(false);
  });
  it('is served under the doctor’s learning routes', () => {
    expect(routes.watchLater).toBe(watchLaterRoutes);
    expect(Object.values(watchLaterRoutes).every((r) => r.auth && r.path.startsWith('/v1/learning/topics/:slug/watch-later'))).toBe(true);
    expect(WATCH_LATER_MAX).toBe(200);
  });
});
