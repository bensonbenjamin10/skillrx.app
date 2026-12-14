import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import type { Block, TopicDocument } from '@skillrx/contracts';
import { INK_PRINT_SCHEME, type InkBlock, inkBlocks as inkBlocksOf, inkLayout } from '../domain/ink-print';
import { liveOf } from '../domain/model';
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

/** The ink print of a block (`b1:`, see domain/ink-print.ts); pinned by ink-print.test.ts. */
const inkPrinter = (layout: unknown): string => `${INK_PRINT_SCHEME}:${createHash('sha256').update(JSON.stringify(layout)).digest('hex').slice(0, 32)}`;
export const inkPrintOf = (block: Block, doc: Pick<TopicDocument, 'questions'>): string => inkPrinter(inkLayout(block, doc));
/** Every block of a document with its ink print, by id. */
export const inkBlocks = (doc: TopicDocument): Map<string, InkBlock> => inkBlocksOf(doc, inkPrinter);

/**
 * What the ink of a doctor needs of blocks (R1-24): for the version she wrote on (by default the live one). `at.known`:
 * that version was published and signed off (live, since replaced, or withdrawn); a draft or a version never made is
 * not one ink is accepted against. `liveVersion`: null while the note is withdrawn (her ink is still accepted against
 * the version she names, Pen plan v2.1 N-M2). A block the version does not have is left out. No text crosses.
 */
export interface InkBlocksAnswer {
  liveVersion: number | null;
  at: { version: number; known: boolean };
  blocks: Map<string, InkBlock>;
}

/**
 * What the learning context may know of a live note to keep a doctor's highlights (R1-51): whether the note has a
 * place, and a fingerprint of the words there. No note text crosses this seam, so nothing here is reading and the
 * meter is not asked. No depth either: a place is the note's, as a save's is (the reader shows a doctor whose
 * segment the topic does not serve every block). Never a draft.
 */
@Injectable()
export class PlaceReadService {
  constructor(@Inject(TOPICS) private readonly topics: Topics) {}

  /**
   * The blocks `ids` of the note at `version` (left out: the live one), each with its type, its ink print, its section
   * and the block before it. Null when the note was never published, or when no version is named and none is live.
   * Only the version asked is read.
   */
  async inkBlocks(slug: string, ids: readonly string[], version?: number): Promise<InkBlocksAnswer | null> {
    const v = await this.versionOf(slug, version);
    if (!v) return null;
    const { liveVersion, want, then } = v;
    // No blocks asked (the list's ETag, a change naming none): the versions are enough, the document is not read.
    if (!ids.length) return { liveVersion, at: { version: want, known: !!then }, blocks: new Map() };
    const doc = then ? await this.topics.document(then.id) : null;
    if (!doc) return { liveVersion, at: { version: want, known: false }, blocks: new Map() };
    const all = inkBlocks(doc);
    return { liveVersion, at: { version: want, known: true }, blocks: new Map(ids.flatMap((id) => (all.has(id) ? [[id, all.get(id)!] as const] : []))) };
  }

  /**
   * The note's sections at `version` (left out: the live one), in the note's order: each level-1 heading's block id
   * and its ink print (R1-24c: a typed note keeps the print of its heading's words). Null as inkBlocks: never published,
   * or no version named and none live. `at.known` false: that version is not one a note is accepted against.
   */
  async noteSections(slug: string, version?: number): Promise<{ liveVersion: number | null; at: { version: number; known: boolean }; sections: { id: string; print: string }[] } | null> {
    const v = await this.versionOf(slug, version);
    if (!v) return null;
    const { liveVersion, want, then } = v;
    const doc = then ? await this.topics.document(then.id) : null;
    if (!doc) return { liveVersion, at: { version: want, known: false }, sections: [] };
    const sections = [...inkBlocks(doc).values()].filter((b) => b.section === b.id).map((b) => ({ id: b.id, print: b.print }));
    return { liveVersion, at: { version: want, known: true }, sections };
  }

  /** The live version (null while withdrawn), the version asked (else the live one) and its published row, if any. */
  private async versionOf(slug: string, version?: number) {
    const state = await this.topics.find(slug);
    const published = (state?.versions ?? []).filter((v) => v.status === 'published' && v.signOff);
    if (!published.length) return null;
    const live = liveOf(state);
    const liveVersion = live?.signOff ? live.version : null;
    const want = version ?? liveVersion;
    if (want === null) return null;
    return { liveVersion, want, then: published.find((v) => v.version === want) };
  }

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
