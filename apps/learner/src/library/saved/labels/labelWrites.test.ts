import type { SavedItem, SavedListResponse } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { labelFault, labelWritesSettled, replaceLabel, track, withRestored } from './labelWrites';

const item = (id: string, savedAt: string) => ({ id, savedAt }) as unknown as SavedItem;
const list = (over: Partial<SavedListResponse>): SavedListResponse => ({ items: [], labels: [], hidden: 0, limits: { labels: 4, items: 300 }, ...over }) as SavedListResponse;

describe('label writes', () => {
  it('changes a label in its place and adds a new one at the end', () => {
    const l = list({ labels: [{ id: 'a', name: 'A', colour: 'purple' }, { id: 'b', name: 'B', colour: 'amber' }] });
    expect(replaceLabel(l, { id: 'a', name: 'A2', colour: 'teal' }).labels.map((x) => x.name)).toEqual(['A2', 'B']);
    expect(replaceLabel(l, { id: 'c', name: 'C', colour: 'blue' }).labels.map((x) => x.id)).toEqual(['a', 'b', 'c']);
  });

  it('puts a restored item back in its own place, newest first', () => {
    const l = list({ items: [item('n', '2026-12-14T03:00:00Z'), item('o', '2026-12-12T03:00:00Z')] });
    expect(withRestored(l, item('m', '2026-12-13T03:00:00Z')).items.map((i) => i.id)).toEqual(['n', 'm', 'o']);
    expect(withRestored(l, item('z', '2026-12-01T03:00:00Z')).items.map((i) => i.id)).toEqual(['n', 'o', 'z']);
  });

  it('names a failure by its code', () => {
    expect(labelFault('LABEL_LIMIT', 4)).toBe('You have 4 labels already. Delete one to make another.');
    expect(labelFault('NETWORK', 4)).toMatch(/connection/);
  });

  it('settles once every write it holds has landed', async () => {
    let done = () => undefined as void;
    const slow = new Promise<void>((r) => (done = r));
    track(slow);
    let settled = false;
    const wait = labelWritesSettled().then(() => (settled = true));
    await Promise.resolve();
    expect(settled).toBe(false);
    done();
    await wait;
    expect(settled).toBe(true);
  });
});
