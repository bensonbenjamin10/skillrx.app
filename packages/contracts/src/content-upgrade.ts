import type { Block, TopicDocument } from './content';
import type { BlockV1, TopicDocumentV1 } from './content-v1';

/**
 * Upgrades a stored v1 document to v2 for reading (ADR-0008 §1). Pure. The stored document and its signed-off hash
 * are never changed: only what is served is upgraded. Parts get positional ids (`r1…`, `i1…`, `p1…`, `s1…`): v1 had
 * no ids for them, nothing could anchor to them, and a v2 revision of the topic names them properly (removing the
 * positional ones is then a removal like any other).
 */
export class UpgradeRefused extends Error {}

const ids = <T, U>(xs: readonly T[], prefix: string, f: (x: T, id: string) => U): U[] => xs.map((x, i) => f(x, `${prefix}${i + 1}`));

/**
 * What to do with a v1 `figure`, which v2 has no place for (it held a url, not our stored copy). Sign-off refuses it,
 * so no new one goes live; reading shows its words (caption, alt text and credit) as text, so a note that somehow holds
 * one still opens. No pack and no published version on staging has ever held one.
 */
export type FigurePolicy = 'refuse' | 'as-text';

export function upgradeBlockV1(b: BlockV1, figures: FigurePolicy = 'refuse'): Block {
  switch (b.type) {
    case 'table':
      return { ...b, rows: ids(b.rows, 'r', (cells, id) => ({ id, cells })) };
    case 'list':
      return { ...b, items: ids(b.items, 'i', (text, id) => ({ id, text })) };
    case 'summary':
      return { ...b, points: ids(b.points, 'p', (text, id) => ({ id, text })) };
    case 'case':
      return { ...b, steps: ids(b.steps, 's', (s, id) => ({ id, ...s })) };
    case 'figure': {
      if (figures === 'refuse') throw new UpgradeRefused(`block "${b.id}" is a v1 figure, which v2 replaced with image; re-import the topic as v2`);
      const { id, page, segments } = b;
      const words = [...(b.caption ?? []), { text: `${b.caption ? ' ' : ''}(Picture: ${b.alt}. ${b.credit})` }];
      return { type: 'text', id, ...(page ? { page } : {}), ...(segments ? { segments } : {}), content: words };
    }
    default:
      return b;
  }
}

export function upgradeV1(d: TopicDocumentV1, figures: FigurePolicy = 'refuse'): TopicDocument {
  return { ...d, schemaVersion: 2, blocks: d.blocks.map((b) => upgradeBlockV1(b, figures)) };
}

/** A stored document of either version, as v2, for reading (a v1 figure is shown as its words). v2 is returned as it is. */
export function upgradeStored(d: TopicDocument | TopicDocumentV1): TopicDocument {
  return d.schemaVersion === 1 ? upgradeV1(d, 'as-text') : d;
}
