import { inkFrameMatters, type Block } from '@skillrx/contracts';
import { sectionIndexAt, sectionsOf, type Section } from '../model';
import { fitsAsWritten, type InkHere, type InkLine } from './engine';

/** A block's ink layer as measured (`onLayout`): the block's drawn view, or a table's scroll content, or a picture. */
export interface InkSize {
  width: number;
  height: number;
}

/**
 * Where each of her lines shows in the note on screen (R1-166). One plan for the whole note, so a section's free ink
 * is one card (M4) and ink on a block the note no longer has still has a place (H1).
 */
export interface InkPlan {
  /** Over a block's words or picture, by block. */
  over: ReadonlyMap<string, readonly InkLine[]>;
  /**
   * Margin notes beside a block (R1-174), by block: placed by the block's top and the column edge at any frame, the web
   * too. Where the margin has no room for one it folds into the block's tab (`margin.ts`, `foldMargin`).
   */
  margin: ReadonlyMap<string, readonly InkLine[]>;
  /** Dimmed after a block that changed since she wrote on it: Delete and Keep it. */
  dimmed: ReadonlyMap<string, readonly InkLine[]>;
  /** Dimmed after the block where a block the note no longer has stood: Delete only (a keep has no block to keep it on). */
  removed: ReadonlyMap<string, readonly InkLine[]>;
  /** A section's free ink ("Your ink · Written on your tablet"): one card after the section's last block. */
  cards: ReadonlyMap<string, readonly InkLine[]>;
  /** Blocks on screen with ink of their own: their ink layer measures itself. */
  inked: ReadonlySet<string>;
  /** Picture blocks' height over width, for picture ink shown in a card. */
  ratios: ReadonlyMap<string, number>;
  /** The list was judged on another version than the one on screen: every line in a card, no buttons. */
  stale: boolean;
}

export const EMPTY_PLAN: InkPlan = { over: new Map(), margin: new Map(), dimmed: new Map(), removed: new Map(), cards: new Map(), inked: new Set(), ratios: new Map(), stale: false };

export interface PlanInput {
  lines: readonly InkLine[];
  /** The blocks shown, in order (the doctor's depth). */
  blocks: readonly Block[];
  /** Every block of the note on screen, shown or not: a line on a block outside it is on a block the note no longer has. */
  every: ReadonlySet<string>;
  here: InkHere;
  /** The ink layers measured so far, by block. */
  sizes: ReadonlyMap<string, InkSize>;
  stale: boolean;
}

/** Blocks whose ink layer is not the block's own drawn view: a table (its scroll content) and a picture (its frame). */
export const INK_LAYER_ELSEWHERE: ReadonlySet<Block['type']> = new Set(['table', 'image', 'labelled-image']);

/** The last shown block of the section that holds block `i` ('' before the first heading counts as a section). */
export function sectionEnd(blocks: readonly Block[], sections: readonly Section[], i: number): string | undefined {
  const k = sectionIndexAt(sections, i);
  return blocks[(sections[k + 1]?.start ?? blocks.length) - 1]?.id;
}

/**
 * Where ink on a block the note no longer has stands (H1): after `after` (the block before its block when she wrote)
 * where the note still shows it; else at the end of its `section` ('' is the part before the first heading); else at
 * the end of the note, so it can always be deleted.
 */
export function removedAnchor(line: Pick<InkLine, 'after' | 'section'>, blocks: readonly Block[], sections: readonly Section[]): string | undefined {
  if (line.after && blocks.some((b) => b.id === line.after)) return line.after;
  if (line.section === '') {
    const first = sections[0]?.start ?? blocks.length;
    if (first > 0) return blocks[first - 1]!.id;
  } else {
    const s = sections.findIndex((x) => x.blockId === line.section);
    if (s >= 0) return sectionEnd(blocks, sections, sections[s]!.start);
  }
  return blocks[blocks.length - 1]?.id;
}

const push = (m: Map<string, InkLine[]>, key: string | undefined, l: InkLine) => {
  if (key) m.set(key, [...(m.get(key) ?? []), l]);
};

/**
 * Sorts her lines into the plan. A line on a block the note no longer has is `removed`, after where the block stood.
 * Stale: every line in its section's card. `fits: false`: dimmed after its block. `box`: over its picture. A margin
 * note (`side`): beside its block, at any frame (contracts `inkFrameMatters`, R1-174). Column `px`: over
 * the words where it was written at this frame, else in its section's card. A `px` line whose frame lists the block's
 * drawn width (every stroke the pen writes since the R1-167 device check; a wide table before it) is judged on that
 * block's drawn width now, and waits until the block is measured, so no card shows that then vanishes (M1). Older
 * frames without an entry are judged on the column's width.
 */
export function planInk({ lines, blocks, every, here, sizes, stale }: PlanInput): InkPlan {
  const sections = sectionsOf(blocks);
  const at = new Map(blocks.map((b, i) => [b.id, i] as const));
  const over = new Map<string, InkLine[]>();
  const margin = new Map<string, InkLine[]>();
  const dimmed = new Map<string, InkLine[]>();
  const removed = new Map<string, InkLine[]>();
  const cards = new Map<string, InkLine[]>();
  const inked = new Set<string>();
  for (const l of lines) {
    const i = at.get(l.block);
    if (i === undefined) {
      // Not at this depth (a block for another segment): not drawn, as before. Gone from the note: placed by its neighbours.
      if (!every.has(l.block)) push(stale ? cards : removed, removedAnchor(l, blocks, sections), l);
      continue;
    }
    inked.add(l.block);
    if (stale) push(cards, sectionEnd(blocks, sections, i), l);
    else if (!l.fits) push(dimmed, l.block, l);
    else if (!inkFrameMatters(l)) push(l.side ? margin : over, l.block, l);
    else {
      const own = l.frame.blockWidths?.[l.block] !== undefined;
      const size = sizes.get(l.block);
      if (own && !size) continue;
      if (fitsAsWritten(l.frame, l.block, here, size?.width)) push(over, l.block, l);
      else push(cards, sectionEnd(blocks, sections, i), l);
    }
  }
  return { over, margin, dimmed, removed, cards, inked, ratios: pictureRatios(blocks), stale };
}

/** The plan the note draws: none of her ink while "Show my ink" is off (R1-170), cards included. */
export const shownPlan = (input: PlanInput | null, off: boolean): InkPlan => (input && !off ? planInk(input) : EMPTY_PLAN);

/** Picture blocks' height over width, from their assets. */
export function pictureRatios(blocks: readonly Block[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const b of blocks) if ((b.type === 'image' || b.type === 'labelled-image') && b.asset) out.set(b.id, b.asset.height / b.asset.width);
  return out;
}

/** Whether a block has a card of ink after it. */
export const hasCards = (plan: InkPlan, block: string): boolean => plan.dimmed.has(block) || plan.removed.has(block) || plan.cards.has(block);

/**
 * Where focus goes after Delete or Keep it on the cards after block `from` (L4, N3): those cards' block if it still has
 * a card, or the very next block's, both on screen where she pressed; else the section's heading, never a card further
 * down (on a one-section note that is the free-ink card at the note's end, off screen). Nothing before the first heading.
 */
export function focusAfterSettle(plan: InkPlan, blocks: readonly Block[], from: string): string | undefined {
  const sections = sectionsOf(blocks);
  const i = blocks.findIndex((b) => b.id === from);
  if (i < 0) return undefined;
  const k = sectionIndexAt(sections, i);
  const end = (sections[k + 1]?.start ?? blocks.length) - 1;
  for (let j = i; j <= Math.min(i + 1, end); j++) if (hasCards(plan, blocks[j]!.id)) return blocks[j]!.id;
  return k < 0 ? undefined : sections[k]!.blockId;
}
