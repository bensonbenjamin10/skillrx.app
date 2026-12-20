import type { SegmentId, TopicDocument, TopicDocumentV1 } from '@skillrx/contracts';

/**
 * What lists need of a note without opening its document (R1-93): the document's `topic` object, its numbered
 * sections (the level-1 headings, in order) and how many quick checks it has. Stored beside the document whenever
 * the document is written, so a book of 500 notes is listed without reading 500 documents.
 *
 * This is the one definition. A row written before the columns existed has none; whoever reads it derives it with
 * this same function and stores it (see the catalogue repository's `toc`).
 */
export interface VersionSummary {
  meta: { title: string; highYield: boolean; segments: Array<{ segment: SegmentId; minutes: number }>; aliases?: string[]; alsoCovers?: number[] } & Record<string, unknown>;
  outline: string[];
  checks: number;
}

export function summaryOf(doc: TopicDocument | TopicDocumentV1): VersionSummary {
  const outline: string[] = [];
  let checks = 0;
  for (const b of doc.blocks) {
    if (b.type === 'heading' && b.level === 1) outline.push(b.text);
    else if (b.type === 'question') checks++;
  }
  return { meta: doc.topic, outline, checks };
}
