import type { AdminTopicDetail, AdminTopicSummary } from '@skillrx/contracts';
import { draftOf, learnerState, liveOf, type TopicState, type VersionRecord } from '../domain/model';

/** Admin views of a topic, built from its state. Database rows never reach the wire. */
export function toSummary(s: TopicState): AdminTopicSummary {
  const live = liveOf(s);
  const draft = draftOf(s);
  return {
    slug: s.topic.slug,
    title: (draft ?? live ?? s.versions[0])?.title ?? s.topic.slug,
    book: s.topic.bookSlug,
    chapter: s.topic.chapterNumber,
    order: s.topic.sortOrder,
    learnerState: learnerState(s),
    live: live?.signOff ? { version: live.version, publishedAt: live.signOff.at.toISOString(), reviewedBy: live.signOff.reviewer } : null,
    draft: draft ? { version: draft.version, contentHash: draft.contentHash, updatedAt: draft.updatedAt.toISOString() } : null,
    withdrawnAt: s.topic.withdrawnAt?.toISOString() ?? null,
  };
}

const toVersion = (v: VersionRecord, liveId: string | null): AdminTopicDetail['versions'][number] => ({
  version: v.version,
  status: v.status,
  live: v.id === liveId,
  contentHash: v.contentHash,
  provenance: {
    book: { slug: v.provenance.bookSlug, title: v.provenance.bookTitle, edition: v.provenance.edition, shortLabel: v.provenance.bookShortLabel },
    chapter: { number: v.provenance.chapterNumber, title: v.provenance.chapterTitle },
    pages: { from: v.provenance.pageFrom, ...(v.provenance.pageTo !== null ? { to: v.provenance.pageTo } : {}) },
    draftingModel: v.provenance.draftingModel,
    draftedAt: v.provenance.draftedAt.toISOString(),
    reviewModel: v.provenance.reviewModel,
  },
  signOff: v.signOff
    ? { by: v.signOff.by, reviewer: v.signOff.reviewer, note: v.signOff.note, at: v.signOff.at.toISOString(), selfReviewed: v.signOff.selfReviewed }
    : null,
  withdrawn: v.withdrawn ? { at: v.withdrawn.at.toISOString(), reason: v.withdrawn.reason } : null,
  createdAt: v.createdAt.toISOString(),
  updatedAt: v.updatedAt.toISOString(),
});

export const toDetail = (s: TopicState): AdminTopicDetail => ({
  topic: toSummary(s),
  versions: s.versions.map((v) => toVersion(v, s.topic.liveVersionId)),
});
