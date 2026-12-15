import type { WatchLaterItem } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { createWaitingHold, notRemovedLine, shownWaiting, withoutItem } from './waitingHold';

// R1-165: a doctor removes an item from Watch later in My marks, with Undo (design pass W1 ruling).

const item = (blockId: string): WatchLaterItem => ({
  blockId,
  kind: 'video',
  title: blockId,
  durationSec: 60,
  source: 'listen',
  state: 'waiting',
  gone: false,
  version: 1,
  addedAt: '2026-12-15T06:00:00.000Z',
  watchedAt: null,
});
const tick = () => new Promise((r) => setTimeout(r, 0));

function harness(fails: ReadonlySet<string> = new Set()) {
  const sent: string[] = [];
  const gone: string[] = [];
  const back: string[] = [];
  const hold = createWaitingHold(
    (b) => {
      sent.push(b);
      return fails.has(b) ? Promise.reject(new Error('down')) : Promise.resolve();
    },
    { gone: (b) => void gone.push(b), back: (b) => void back.push(b) },
  );
  return { hold, sent, gone, back };
}

describe('holding a Watch later removal', () => {
  it('sends nothing while the toast offers Undo, and the item leaves the card at once', () => {
    const { hold, sent } = harness();
    hold.hold('v1');
    expect(sent).toEqual([]);
    expect(hold.held()).toBe('v1');
    expect(shownWaiting([item('v1'), item('v2')], hold.hidden()).map((i) => i.blockId)).toEqual(['v2']);
  });

  it('Undo drops the removal without the server, and the item is back', () => {
    const { hold, sent } = harness();
    hold.hold('v1');
    expect(hold.undo()).toBe('v1');
    hold.flush();
    expect(sent).toEqual([]);
    expect(shownWaiting([item('v1')], hold.hidden()).map((i) => i.blockId)).toEqual(['v1']);
    expect(hold.undo()).toBeNull();
  });

  it('the toast going (or My marks closing, or leaving the note) sends it once', async () => {
    const { hold, sent, gone } = harness();
    hold.hold('v1');
    hold.flush();
    hold.flush();
    await tick();
    expect(sent).toEqual(['v1']);
    expect(gone).toEqual(['v1']);
    expect(hold.held()).toBeNull();
  });

  it('another removal sends the one held before it', async () => {
    const { hold, sent } = harness();
    hold.hold('v1');
    hold.hold('l1');
    expect(sent).toEqual(['v1']);
    expect(hold.held()).toBe('l1');
    hold.flush();
    await tick();
    expect(sent).toEqual(['v1', 'l1']);
  });

  it('keeps the item off the card while its removal is on its way, and lets it back only when it fails (review M1)', async () => {
    let fail: (e: Error) => void = () => {};
    let changes = 0;
    const hold = createWaitingHold(() => new Promise((_, no) => (fail = no)), { gone: () => {}, back: () => {} }, () => void changes++);
    hold.hold('v1');
    hold.flush();
    expect(hold.held()).toBeNull();
    expect(shownWaiting([item('v1'), item('v2')], hold.hidden()).map((i) => i.blockId)).toEqual(['v2']);
    fail(new Error('down'));
    await tick();
    expect(changes).toBe(1);
    expect(shownWaiting([item('v1'), item('v2')], hold.hidden()).map((i) => i.blockId)).toEqual(['v1', 'v2']);
  });

  it('a removal that does not get through puts the item back', async () => {
    const { hold, gone, back } = harness(new Set(['v1']));
    hold.hold('v1');
    hold.flush();
    await tick();
    expect(gone).toEqual([]);
    expect(back).toEqual(['v1']);
  });
});

describe('the Watch later card', () => {
  it('goes when its last row goes', () => {
    expect(shownWaiting([item('v1')], new Set(['v1']))).toEqual([]);
    expect(withoutItem([item('v1')], 'v1')).toEqual([]);
  });

  it('drops an item watched to its end, and keeps the rest in order', () => {
    expect(withoutItem([item('a'), item('b'), item('c')], 'b').map((i) => i.blockId)).toEqual(['a', 'c']);
  });

  it('says why a removal failed: offline, or still there', () => {
    expect(notRemovedLine(true)).toEqual({ lead: 'Not removed.', text: 'It’s still in Watch later.' });
    expect(notRemovedLine(false)).toEqual({ lead: 'Not removed.', text: 'You’re offline.' });
  });
});
