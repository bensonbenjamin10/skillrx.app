import { describe, expect, it } from 'vitest';
import { asksFor, createInkCounts, inkCountLabel, inkCountOf } from './inkCounts';

const tick = () => new Promise((r) => setTimeout(r, 0));

describe('the Library’s pen mark (board PenAcrossApp, "Library: where you wrote")', () => {
  it('counts the parts of a note that carry her ink, as My marks lists them', () => {
    expect(inkCountOf({ blocks: [{ block: 'b1', section: 's', strokes: 4, dimmed: 0, margin: 0 }, { block: 'b2', section: 's', strokes: 1, dimmed: 1, margin: 1 }] })).toBe(2);
    expect(inkCountOf({ blocks: [] })).toBe(0);
    expect(inkCountLabel(1)).toBe('Your ink on 1 part of this note');
    expect(inkCountLabel(3)).toBe('Your ink on 3 parts of this note');
  });

  it('asks only about notes she has opened, each once', () => {
    expect(asksFor([{ slug: 'a', state: 'read' }, { slug: 'b', state: 'new' }, { slug: 'c', state: 'continue' }, { slug: 'a', state: 'read' }, { slug: 'd', state: 'today' }])).toEqual(['a', 'c', 'd']);
  });

  it('asks a few at a time, keeps answers a while, and leaves a failure unknown to be asked again', async () => {
    let t = 0;
    const asked: string[] = [];
    const answers: Record<string, number | Error> = { a: 3, b: 0, c: new Error('x'), d: 1 };
    const store = createInkCounts(
      (slug) => {
        asked.push(slug);
        const a = answers[slug]!;
        return a instanceof Error ? Promise.reject(a) : Promise.resolve(a);
      },
      { limit: 2, keepMs: 1000, now: () => t },
    );
    let heard = 0;
    store.subscribe(() => (heard += 1));
    store.ask(['a', 'b', 'c', 'd']);
    expect(asked).toEqual(['a', 'b']);
    await tick();
    await tick();
    expect(asked).toEqual(['a', 'b', 'c', 'd']);
    expect([store.known('a'), store.known('b'), store.known('c'), store.known('d')]).toEqual([3, 0, undefined, 1]);
    expect(heard).toBe(3);
    store.ask(['a', 'c']);
    expect(asked.slice(4)).toEqual(['c']);
    t = 2000;
    store.ask(['a']);
    expect(asked.slice(5)).toEqual(['a']);
  });

  it('her ink saved on a note marks its count stale: asked again at once, the old count showing until the new lands (review M4)', async () => {
    const answers: Record<string, number> = { a: 1, b: 0 };
    const asked: string[] = [];
    const store = createInkCounts((slug) => (asked.push(slug), Promise.resolve(answers[slug]!)), { keepMs: 60_000, now: () => 0 });
    store.ask(['a', 'b']);
    await tick();
    answers.a = 2;
    store.invalidate('a');
    expect(store.known('a')).toBe(1);
    store.ask(['a', 'b']);
    expect(asked).toEqual(['a', 'b', 'a']);
    await tick();
    expect(store.known('a')).toBe(2);
    // Fresh again: kept for the minute.
    store.ask(['a']);
    expect(asked).toEqual(['a', 'b', 'a']);
  });

  it('a count on its way when her ink is saved is asked again once it lands', async () => {
    const asked: string[] = [];
    const store = createInkCounts((slug) => (asked.push(slug), Promise.resolve(asked.length)), { now: () => 0 });
    store.ask(['a']);
    store.invalidate('a');
    await tick();
    store.ask(['a']);
    expect(asked).toEqual(['a', 'a']);
  });

  it('a note she wrote in is asked about though the Library list still says new', () => {
    const store = createInkCounts(() => Promise.resolve(1));
    const notes = [{ slug: 'a', state: 'new' as const }, { slug: 'b', state: 'new' as const }];
    expect(asksFor(notes, store.written)).toEqual([]);
    store.invalidate('a');
    expect(asksFor(notes, store.written)).toEqual(['a']);
  });
});
