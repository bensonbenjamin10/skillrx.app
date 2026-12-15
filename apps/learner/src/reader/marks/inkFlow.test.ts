import { describe, expect, it, vi } from 'vitest';
import { decodeInk } from '../ink/engine';
import { NO_STEPS, made, shownLines, type LocalChange } from '../ink/pen/steps';
import { EMPTY_PLAN, shownPlan } from '../ink/plan';
import { BLOCKS, EVERY, TABLET, TABLET_HERE, stroke } from '../ink/testInk';
import { sectionsOf } from '../model';
import { inkRows, inkSpots, spotsKey, withInk } from './inkRows';

vi.mock('react-native', () => ({ Platform: { OS: 'web' } }));
vi.mock('expo-secure-store', () => ({}));

const kept = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) });

/**
 * Narrative (R1-170): a doctor wrote on two sections of a note on her tablet, one stroke saved and one written this
 * visit (still in the pen's store). She opens My marks: two ink rows among her marks, "Your ink · One" and "Your ink ·
 * Three". She taps the second: the note goes to its block. She turns "Show my ink" off: the note draws none of her ink
 * (the rows stay), and the choice is kept on the device for her alone. She turns it on: her ink is back.
 */
describe('a doctor finds her ink in My marks, hides it and shows it again', () => {
  it('walks: two sections of ink → two rows → tap opens the block → hide → show', async () => {
    const { inkHiddenNow, saveInkHidden } = await import('../prefs');
    const sections = sectionsOf(BLOCKS);
    // 1. One stroke saved on b-a (section One); one written this visit on b-c (section Three), not yet listed.
    const saved = decodeInk([stroke({ block: 'b-a' })], [TABLET]).lines;
    const fresh = { ...decodeInk([stroke({ block: 'b-c', section: 'h-3', after: 'h-3' })], [TABLET]).lines[0]! };
    const steps = made(NO_STEPS, { id: 'c1', step: 1, applied: true, body: { topic: 'fuo', version: 1, step: 1 }, lines: [fresh] } as LocalChange);
    const shown = shownLines(saved, steps)!;
    const before = spotsKey(inkSpots(saved));
    const after = spotsKey(inkSpots(shown));
    // The reader is drawn again for My marks because a block now has ink…
    expect(after).not.toBe(before);
    // …and not for a second stroke on the same block.
    expect(spotsKey(inkSpots([...shown, { ...fresh, id: 'another' }]))).toBe(after);

    // 2. My marks: two rows, in the note's order, each named by its section.
    const rows = withInk([], inkRows(inkSpots(shown), BLOCKS, sections, EVERY, new Map()), BLOCKS, sections);
    expect(rows.map((r) => r.heading)).toEqual(['Your ink · One', 'Your ink · Three']);

    // 3. She taps "Your ink · Three": the note opens at b-c (My marks' `go({ block })`).
    expect(rows[1]!.opens).toEqual({ block: 'b-c' });

    // 4. "Show my ink" off: no ink on the note, no cards; kept for her on this device, not for another doctor.
    const input = { lines: shown, blocks: BLOCKS, every: EVERY, here: TABLET_HERE, sizes: new Map(), stale: false };
    expect(shownPlan(input, false).over.get('b-a')).toHaveLength(1);
    expect(shownPlan(input, true)).toBe(EMPTY_PLAN);
    await saveInkHidden('doc-1', true);
    expect(inkHiddenNow('doc-1')).toBe(true);
    expect(inkHiddenNow('doc-2')).toBe(false);
    // The rows stay while her ink is hidden: My marks lists what she wrote.
    expect(rows).toHaveLength(2);

    // 5. On again (the switch, or a pen touching the note): her ink is back over the words.
    await saveInkHidden('doc-1', false);
    expect(inkHiddenNow('doc-1')).toBe(false);
    expect(shownPlan(input, false).over.get('b-c')).toHaveLength(1);
  });
});
