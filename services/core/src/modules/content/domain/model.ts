/** A book as the content context holds it. */
export interface BookRecord {
  id: string;
  slug: string;
  title: string;
  edition: string;
  specialtyId: string;
  updatedAt: Date;
}

export interface ChapterRecord {
  id: string;
  bookId: string;
  number: number;
  title: string;
  pageFrom: number;
  pageTo: number | null;
  updatedAt: Date;
}

export type VersionStatus = 'draft' | 'published' | 'discarded';

/** Where a draft came from: the book as it was at import, the pages, and how it was drafted. */
export interface Provenance {
  bookSlug: string;
  bookTitle: string;
  edition: string;
  pageFrom: number;
  pageTo: number | null;
  draftingModel: string;
  draftedAt: Date;
  reviewModel: string | null;
}

export interface SignOff {
  by: string;
  reviewer: string;
  note: string;
  at: Date;
}

/** A version's header: everything but its document (fetched on its own when needed). */
export interface VersionRecord {
  id: string;
  version: number;
  status: VersionStatus;
  /** The document's topic title. */
  title: string;
  contentHash: string;
  provenance: Provenance;
  editedBy: string;
  signOff: SignOff | null;
  withdrawn: { at: Date; reason: string } | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface TopicRecord {
  id: string;
  slug: string;
  chapterId: string;
  bookSlug: string;
  chapterNumber: number;
  sortOrder: number;
  liveVersionId: string | null;
  withdrawnAt: Date | null;
}

/** A topic and its versions, newest first, read under the topic's lock. */
export interface TopicState {
  topic: TopicRecord;
  versions: VersionRecord[];
}

export const draftOf = (s: TopicState | null): VersionRecord | null => s?.versions.find((v) => v.status === 'draft') ?? null;
export const liveOf = (s: TopicState | null): VersionRecord | null =>
  (s?.topic.liveVersionId && s.versions.find((v) => v.id === s.topic.liveVersionId)) || null;
export const learnerState = (s: TopicState): 'live' | 'withdrawn' | 'unpublished' =>
  s.topic.liveVersionId ? 'live' : s.topic.withdrawnAt ? 'withdrawn' : 'unpublished';

/** Who is acting, for the audit row written beside the change. */
export interface Actor {
  doctorId: string;
  traceId: string;
}
