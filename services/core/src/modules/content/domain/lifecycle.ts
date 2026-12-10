import type { TopicDocument } from '@skillrx/contracts';
import { draftOf, lastPublishedOf, liveOf, type Provenance, type TopicState } from './model';

/**
 * The topic lifecycle as pure decisions. The service hands one of these to the repository, which reads the topic's
 * state under its row lock, asks the decision what to do, and does exactly that (and its audit row) in the same
 * transaction. So two admins acting at once apply one after the other, and a retry is answered, not repeated.
 *
 *   import ─► draft ──sign-off──► published (live) ──withdraw──► (nothing for learners)
 *               │  ▲ replace                  ▲ a newer version's sign-off supersedes it
 *               └─► discarded
 */

/** Where a version puts its topic: the chapter (resolved from book + number) and order. */
export interface Placement {
  chapterId: string;
  sortOrder: number;
}

export interface DraftWrite {
  document: TopicDocument;
  contentHash: string;
  provenance: Provenance;
}

export type Refusal = { code: 'NOT_FOUND' | 'CONFLICT'; message: string };
export interface AuditNote {
  action: string;
  version: number | null;
  detail: Record<string, unknown>;
}

export type Decision =
  | { kind: 'refuse'; refusal: Refusal }
  /** Nothing to do: the state already is what was asked (a retry). */
  | { kind: 'noop' }
  | { kind: 'createDraft'; version: number; draft: DraftWrite; placement: Placement | null; audit: AuditNote }
  | { kind: 'replaceDraft'; draft: DraftWrite; placement: Placement | null; audit: AuditNote }
  | { kind: 'discardDraft'; audit: AuditNote }
  | { kind: 'publish'; signOff: { reviewer: string; note: string; selfReviewed: boolean }; placement: Placement; audit: AuditNote }
  | { kind: 'withdraw'; reason: string; audit: AuditNote };

const refuse = (code: Refusal['code'], message: string): Decision => ({ kind: 'refuse', refusal: { code, message } });
const nextVersion = (s: TopicState | null): number => Math.max(0, ...(s?.versions.map((v) => v.version) ?? [])) + 1;

/**
 * POST import: a new draft. A topic that does not exist yet is created. The same document again (by hash) is a retry
 * and changes nothing; a different one while a draft exists is refused (replace it on purpose, or discard it).
 * Placement follows the draft only while the topic has never been live; afterwards it changes on publish.
 */
export function decideImport(s: TopicState | null, draft: DraftWrite, placement: Placement): Decision {
  const existing = draftOf(s);
  if (existing) {
    if (existing.contentHash === draft.contentHash) return { kind: 'noop' };
    return refuse('CONFLICT', `"${draft.document.topic.slug}" already has a draft (version ${existing.version}). Replace it with PUT …/draft, or discard it first.`);
  }
  const live = liveOf(s);
  if (live?.contentHash === draft.contentHash)
    return refuse('CONFLICT', `This is the same as the live version ${live.version}; there is nothing new to review.`);
  const version = nextVersion(s);
  return {
    kind: 'createDraft',
    version,
    draft,
    placement: s?.topic.liveVersionId ? null : placement,
    audit: { action: 'content.draft.import', version, detail: { contentHash: draft.contentHash, created: !s } },
  };
}

/** PUT draft: replaces the existing draft. No draft is NOT_FOUND; the same document is a retry. */
export function decideReplace(s: TopicState | null, draft: DraftWrite, placement: Placement): Decision {
  const existing = draftOf(s);
  if (!s || !existing) return refuse('NOT_FOUND', `"${draft.document.topic.slug}" has no draft to replace. Import one first.`);
  if (existing.contentHash === draft.contentHash) return { kind: 'noop' };
  const live = liveOf(s);
  if (live?.contentHash === draft.contentHash)
    return refuse('CONFLICT', `This is the same as the live version ${live.version}; there is nothing new to review. Discard the draft instead.`);
  return {
    kind: 'replaceDraft',
    draft,
    placement: s.topic.liveVersionId ? null : placement,
    audit: { action: 'content.draft.replace', version: existing.version, detail: { from: existing.contentHash, contentHash: draft.contentHash } },
  };
}

/** DELETE draft: cancels the draft. Nothing to discard is a retry, not an error. */
export function decideDiscard(s: TopicState | null, slug: string): Decision {
  if (!s) return refuse('NOT_FOUND', `No topic "${slug}".`);
  const d = draftOf(s);
  if (!d) return { kind: 'noop' };
  return { kind: 'discardDraft', audit: { action: 'content.draft.discard', version: d.version, detail: { contentHash: d.contentHash } } };
}

/** What the service checked before taking the lock: where the draft goes, and the published version it was compared with. */
export interface PublishCheck {
  placement: Placement;
  baseVersionId: string | null;
}

/** A sign-off: the hash reviewed, the note, the signer and the name the trust line shows for them. */
export interface SignOffRequest {
  contentHash: string;
  note: string;
  signerId: string;
  reviewer: string;
  acceptedRemoved: readonly string[];
}

/**
 * Sign-off and publish (D-19). The doctor signs off the hash they reviewed: a draft that changed since is refused,
 * so nothing reaches a learner that its reviewer did not read. Publishing the hash that is already live is a retry.
 * The signer may be the draft's last editor (one admin can both edit and review); that is recorded as `selfReviewed`.
 * `check` is what the service validated before the lock; if the state moved since, this refuses rather than trust it.
 */
export function decidePublish(s: TopicState | null, slug: string, body: SignOffRequest, check: PublishCheck | null): Decision {
  if (!s) return refuse('NOT_FOUND', `No topic "${slug}".`);
  const d = draftOf(s);
  if (!d) {
    if (liveOf(s)?.contentHash === body.contentHash) return { kind: 'noop' };
    return refuse('NOT_FOUND', `"${slug}" has no draft to publish.`);
  }
  if (d.contentHash !== body.contentHash)
    return refuse('CONFLICT', `The draft (version ${d.version}) changed after this review. Review it again and sign off its current hash.`);
  if (!check || (lastPublishedOf(s)?.id ?? null) !== check.baseVersionId)
    return refuse('CONFLICT', `"${slug}" changed while this sign-off was being checked. Try again.`);
  const prev = liveOf(s);
  const selfReviewed = d.editedBy === body.signerId;
  return {
    kind: 'publish',
    signOff: { reviewer: body.reviewer, note: body.note, selfReviewed },
    placement: check.placement,
    audit: {
      action: 'content.publish',
      version: d.version,
      detail: { contentHash: d.contentHash, reviewer: body.reviewer, selfReviewed, removedBlockIds: body.acceptedRemoved, supersedes: prev?.version ?? null },
    },
  };
}

/**
 * Withdraw: learners get NOT_FOUND for the topic until a new version is signed off. It does NOT fall back to the
 * previous version: a topic is withdrawn because something in it is wrong, and the version before may carry the same
 * error. To restore an older version, import its document as a new draft and sign it off.
 */
export function decideWithdraw(s: TopicState | null, slug: string, reason: string): Decision {
  if (!s) return refuse('NOT_FOUND', `No topic "${slug}".`);
  const live = liveOf(s);
  if (!live) {
    if (s.topic.withdrawnAt) return { kind: 'noop' };
    return refuse('CONFLICT', `"${slug}" has never been published; there is nothing to withdraw.`);
  }
  return { kind: 'withdraw', reason, audit: { action: 'content.withdraw', version: live.version, detail: { reason } } };
}
