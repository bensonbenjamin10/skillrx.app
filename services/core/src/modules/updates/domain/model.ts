import type { ClaimCheck, SecondReading, UpdateChange, UpdateDocument } from '@skillrx/contracts';

/** An update as stored: the draft that waits for a sign-off, and what was signed off last. */
export interface StoredUpdate {
  id: string;
  slug: string;
  origin: 'engine' | 'hand';
  findId: string | null;
  draft: { document: UpdateDocument; hash: string; claims: ClaimCheck[]; reading: SecondReading; at: Date; sentBackFor: string | null } | null;
  live: LiveVersion | null;
  withdrawn: { reason: string; at: Date } | null;
}

export interface LiveVersion {
  document: UpdateDocument;
  hash: string;
  version: number;
  /** First signed off, and last. */
  publishedAt: Date;
  checkedAt: Date;
  checkedBy: string;
  /** Newest first. */
  corrections: Correction[];
}

/** A live version said something wrong: the version that put it right, the signing doctor's line on it, and the words that changed. */
export interface Correction {
  version: number;
  at: Date;
  note: string;
  changes: UpdateChange[];
}

/** An update a learner may read: live and not withdrawn. */
export interface ReadableUpdate {
  id: string;
  live: LiveVersion;
}

export interface StoredQuestion {
  id: string;
  doctorId: string;
  articleId: string;
  words: string;
  askedAt: Date;
  answer: { words: string; by: string; at: Date } | null;
  byRx: boolean;
  closed: boolean;
}

/** Something new at a source, before anyone decided about it. */
export interface FoundItem {
  sourceName: string;
  url: string;
  /** Where its full words are, when not at `url` (the PDF, or PubMed's record). */
  textUrl: string | null;
  title: string;
  snippet: string;
  publishedOn: string;
  india: boolean;
}
export interface StoredFind extends FoundItem {
  id: string;
  specialtyId: string;
  state: 'new' | 'planned' | 'chosen' | 'skipped' | 'written' | 'failed';
  text: string | null;
}
