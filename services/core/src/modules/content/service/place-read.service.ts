import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import type { Block } from '@skillrx/contracts';
import { placeWords, type Selection } from '../domain/grounding-places';
import { TOPICS, type Topics } from '../repository/topics';

/** A place as a highlight names it: a block, and within it a part, a table cell and a range. */
export type PlaceAsk = { block: string } & Selection;

/** `ok: false`: the live note has no such place. `print`: the fingerprint of the words under a range; null without one. */
export type PlaceAnswer = { ok: true; print: string | null } | { ok: false };

/**
 * The fingerprint of the words under a highlight's range. The `v1:` names how the words were cut (`selectedLine`: one
 * part's text as stored, the range in UTF-16 units, trimmed) and hashed: a change to either is a new version, read
 * beside this one, or every stored highlight would stop fitting at one deploy.
 */
export const printOf = (words: string): string => `v1:${createHash('sha256').update(words).digest('hex').slice(0, 32)}`;

/**
 * What the learning context may know of a live note to keep a doctor's highlights (R1-50): whether the note has a
 * place, and a fingerprint of the words there. No note text crosses this seam, so nothing here is reading and the
 * meter is not asked. No depth either: a place is the note's, as a save's is (the reader shows a doctor whose
 * segment the topic does not serve every block). Never a draft.
 */
@Injectable()
export class PlaceReadService {
  constructor(@Inject(TOPICS) private readonly topics: Topics) {}

  /** Null: the note is not live. Otherwise the live version and, for each place asked, in order, what the note has there. */
  async places(slug: string, asks: readonly PlaceAsk[]): Promise<{ version: number; places: PlaceAnswer[] } | null> {
    const live = await this.topics.live(slug);
    if (!live || !live.version.signOff) return null;
    const blocks = new Map<string, Block>(live.document.blocks.map((b) => [b.id, b]));
    const places = asks.map((a): PlaceAnswer => {
      const block = blocks.get(a.block);
      const at = block ? placeWords(block, a) : { ok: false as const };
      return at.ok ? { ok: true, print: at.words === null ? null : printOf(at.words) } : { ok: false };
    });
    return { version: live.version.version, places };
  }
}
