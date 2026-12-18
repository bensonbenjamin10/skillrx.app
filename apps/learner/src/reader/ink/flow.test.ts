import { InkChangeResponse, InkResponse } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { decodeInk } from './engine';
import { focusAfterSettle, planInk } from './plan';
import { asWritten, writtenOn } from './preview';
import { isStale, settleBody, settleTaken, withoutErased } from './settle';
import { BLOCKS, EVERY, TABLET, WEB_HERE, stroke } from './testInk';

/**
 * Narrative (M3): a doctor who wrote on her tablet opens the note on the web after v2 was published. The list loads;
 * her ink is sorted into cards (one per section), a dimmed card on the block that changed, and a Delete-only card where
 * a block was taken out. She deletes the taken-out ink: one change, taken, off the screen at once; the list is
 * loaded again and the card is gone, and focus has somewhere to go.
 */
describe('a doctor opens a note she wrote on, after it changed', () => {
  const ring = stroke({ block: 'b-a' });
  const wave = stroke({ block: 'b-b', colour: 'blue' });
  const changed = stroke({ block: 'b-c', section: 'h-3', after: 'h-3', fits: false });
  const gone = stroke({ block: 'b-cycle', section: 'h-1', after: 'b-a', fits: false });
  const photo = stroke({ block: 'b-photo', space: 'box', frame: TABLET.id });
  const list = (strokes: unknown[]) => InkResponse.parse({ topic: 'fuo', rev: 3, liveVersion: 2, limit: { strokes: 1500, points: 300_000 }, used: { strokes: 0, points: 0 }, frames: [TABLET], strokes });
  const planOf = (r: InkResponse, lines = decodeInk(r.strokes, r.frames).lines) =>
    planInk({ lines, blocks: BLOCKS, every: EVERY, here: WEB_HERE, sizes: new Map(), stale: isStale(r.liveVersion, 2) });

  it('walks: list → over / card / dimmed / removed → Delete → reload', () => {
    // 1. The list loads, judged on the version on screen.
    const first = list([ring, wave, changed, gone, photo]);
    const p = planOf(first);
    expect(p.stale).toBe(false);
    // 2. The web never shows px ink over words: the section's two strokes are one card at its end.
    expect(p.cards.get('b-b')?.map((l) => l.id)).toEqual([ring.id, wave.id]);
    expect(writtenOn(p.cards.get('b-b')!)).toBe('Written on your tablet');
    // Picture ink scales over its picture, on every platform.
    expect(p.over.get('b-photo')?.map((l) => l.id)).toEqual([photo.id]);
    // The changed block's ink is dimmed after it (Delete and Keep it); the taken-out block's stands after b-a (Delete only).
    expect(p.dimmed.get('b-c')?.map((l) => l.id)).toEqual([changed.id]);
    expect(p.removed.get('b-a')?.map((l) => l.id)).toEqual([gone.id]);
    expect(asWritten(p.removed.get('b-a')!)).toHaveLength(1);

    // 3. Delete on the taken-out ink: one change, step 1, erase only.
    const body = settleBody('fuo', 2, p.removed.get('b-a')!.map((l) => l.id), 'erase');
    expect(body).toEqual({ topic: 'fuo', version: 2, step: 1, erase: [gone.id] });
    const answer = InkChangeResponse.parse({ applied: true, step: 1, rev: 4, dropped: [] });
    expect(settleTaken(answer)).toBe(true);
    // Off the screen at once…
    const now = planOf(first, withoutErased(decodeInk(first.strokes, first.frames).lines, body.erase!));
    expect(now.removed.size).toBe(0);
    // 4. …and after the reload too; focus goes to the section's free-ink card, the next card after b-a.
    const reloaded = planOf(list([ring, wave, changed, photo]));
    expect(reloaded.removed.size).toBe(0);
    expect(focusAfterSettle(reloaded, BLOCKS, 'b-a')).toBe('b-b');
  });

  it('a Keep the server drops (the block is gone in that version) is not taken: the card stays and says so', () => {
    expect(settleTaken(InkChangeResponse.parse({ applied: true, step: 1, rev: 4, dropped: [{ id: gone.id, why: 'place' }] }))).toBe(false);
  });

  it('a list judged on a newer version shows every line in a card, with no buttons', () => {
    const r = InkResponse.parse({ ...list([ring, changed, gone]), liveVersion: 3 });
    const p = planOf(r);
    expect(p.stale).toBe(true);
    expect(p.dimmed.size + p.removed.size).toBe(0);
    expect([...p.cards.values()].flat()).toHaveLength(3);
  });
});
