import { Inject, Injectable } from '@nestjs/common';
import { type AdminTopicDetail, conceptSpans, type AuditList, pictureAssets, type PublishBody, type TopicDocument, TopicDocumentShapeV1, upgradeV1, UpgradeRefused, videoPins } from '@skillrx/contracts';
import type { z } from 'zod';
import { issuesOf } from '../../../platform/contract';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { DirectoryService } from '../../identity';
import { blockIdChanges, keptIdIssues, publishMediaIssues, removedIdIssues } from '../domain/document';
import { decidePublish, decideWithdraw, type PublishCheck } from '../domain/lifecycle';
import { draftOf, lastPublishedOf } from '../domain/model';
import { ConceptTaken, takenIssues } from '../domain/concepts';
import { CATALOGUE, type Catalogue } from '../repository/catalogue';
import { MEDIA, type MediaLibrary } from '../repository/media';
import { TOPICS, type Actor, type Topics } from '../repository/topics';
import { hashDocument } from './hash';
import { validationFailed } from './issues';
import { resolveDocument } from './placement';
import { DOCUMENT_SCHEMA, type DocumentSchema } from './rules';
import { SearchIndexer } from './search-indexer.service';
import { ListenRecorder } from './listen-recorder.service';
import { ConceptsService } from './concepts.service';
import { toDetail, toSummary } from './wire';

/** Admin: the doctor's sign-off that publishes a draft (D-19), withdrawal, and the views around them. */
@Injectable()
export class PublishingService {
  constructor(
    @Inject(TOPICS) private readonly topics: Topics,
    @Inject(CATALOGUE) private readonly catalogue: Catalogue,
    @Inject(DirectoryService) private readonly directory: DirectoryService,
    @Inject(DOCUMENT_SCHEMA) private readonly schema: DocumentSchema,
    @Inject(MEDIA) private readonly media: MediaLibrary,
    @Inject(SearchIndexer) private readonly indexer: SearchIndexer,
    @Inject(ListenRecorder) private readonly recorder: ListenRecorder,
    @Inject(ConceptsService) private readonly concepts: ConceptsService,
  ) {}

  async list() {
    return { topics: (await this.topics.list()).map(toSummary) };
  }

  async detail(slug: string): Promise<AdminTopicDetail> {
    const s = await this.topics.find(slug);
    if (!s) throw new AppError('NOT_FOUND', `No topic "${slug}".`);
    return toDetail(s);
  }

  /**
   * Signs off the draft whose hash the reviewer read, as the calling admin, and makes it the live version. The trust
   * line names the signer from identity (display name and credentials), never from the request. The draft is checked
   * again first (its stored hash, the content rules, placement, id stability), so nothing goes live that its reviewer
   * did not read or that a rule since tightened refuses.
   */
  async publish(slug: string, body: PublishBody, actor: Actor, now = new Date()): Promise<AdminTopicDetail> {
    const reviewer = await this.directory.publicName(actor.doctorId);
    if (!reviewer) throw validationFailed([{ path: 'reviewer', message: 'the trust line names you: set your name (PATCH /v1/me) before signing off' }]);
    const checked = await this.check(slug, body);
    const check = checked?.check ?? null;
    const sign = { contentHash: body.contentHash, note: body.note, signerId: actor.doctorId, reviewer, acceptedRemoved: body.acceptRemovedBlockIds ?? [] };
    const res = await this.topics.mutate(slug, (s) => decidePublish(s, slug, sign, check), actor, now).catch((e: unknown) => {
      // Another note was signed off with one of these concepts after the early check: the slug's key refused this one.
      if (!(e instanceof ConceptTaken) || !checked) throw e;
      log.warn('CONTENT_CONCEPT_TAKEN', `topic ${slug}`, { concepts: e.taken.map((t) => t.slug) });
      throw validationFailed(takenIssues(checked.doc, e.taken));
    });
    if (!res.ok) throw new AppError(res.refusal.code, res.refusal.message);
    if (res.changed) {
      log.info('CONTENT_PUBLISHED', `topic ${slug}`, { reviewer, signerId: actor.doctorId });
      const declared = checked?.doc.concepts?.length ?? 0;
      const links = checked?.concepts ?? 0;
      if (declared || links) log.info('CONTENT_CONCEPTS_WRITTEN', `topic ${slug}`, { declared, links });
      // Its passages went into the index with the publish; their vectors come with the next tick, started now.
      this.indexer.nudge();
      // Listen's recorder builds the script and records it after this commit; nothing of Listen is in the publish
      // transaction, so a publish never fails because of it (server plan v2 M9).
      this.recorder.nudge();
    }
    return toDetail(res.state);
  }

  /** Takes the topic away from learners (NOT_FOUND) until a new version is signed off. See decideWithdraw. */
  async withdraw(slug: string, reason: string, actor: Actor, now = new Date()): Promise<AdminTopicDetail> {
    const res = await this.topics.mutate(slug, (s) => decideWithdraw(s, slug, reason), actor, now);
    if (!res.ok) throw new AppError(res.refusal.code, res.refusal.message);
    if (res.changed) log.warn('CONTENT_WITHDRAWN', `topic ${slug}`, { reason });
    return toDetail(res.state);
  }

  async audit(limit = 100): Promise<z.infer<typeof AuditList>> {
    const rows = await this.catalogue.audit(limit);
    return { entries: rows.map((r) => ({ ...r, at: r.at.toISOString() })) };
  }

  /**
   * Checks the draft being signed off, before the lock. Only the draft with the reviewed hash is looked at: any other
   * state is left to the decision under the lock (a retry, a changed draft, no draft), so this returns null there.
   * The decision refuses if the published version compared against here is no longer the newest one.
   */
  private async check(slug: string, body: PublishBody): Promise<{ check: PublishCheck; doc: TopicDocument; concepts: number } | null> {
    const s = await this.topics.find(slug);
    const d = draftOf(s);
    if (!d || d.contentHash !== body.contentHash) return null;
    const row = await this.topics.stored(d.id);
    // Replaced since the state was read: leave it to the decision under the lock, which refuses the stale hash.
    if (!row || row.contentHash !== body.contentHash) return null;
    const stored = row.document as TopicDocument;
    // The hash is what the reviewer signed; the stored document must still be exactly what it was computed from.
    if (hashDocument(stored) !== row.contentHash) {
      log.error('CONTENT_HASH_MISMATCH', `topic ${slug} draft ${d.version}: the stored document does not match its hash`);
      throw new AppError('CONFLICT', `The stored draft (version ${d.version}) no longer matches the hash it was reviewed under. Replace it and review again.`);
    }
    const parsed = this.schema.safeParse(this.asV2(stored));
    if (!parsed.success) throw validationFailed(issuesOf(parsed.error));
    const [pictures, videos] = await Promise.all([
      this.media.heldPictures(pictureAssets(parsed.data.blocks).map((a) => a.sha256)),
      this.media.heldVideos(videoPins(parsed.data.blocks).map((v) => v.sha256)),
    ]);
    const media = publishMediaIssues(parsed.data, { pictures: new Map(pictures.map((h) => [h.sha256, h])), videos: new Map(videos.map((h) => [h.sha256, h])) });
    if (media.length) throw validationFailed(media);
    const r = await resolveDocument(this.catalogue, parsed.data);
    if (!r.ok) throw validationFailed(r.issues);
    const base = lastPublishedOf(s);
    const published = base ? await this.topics.document(base.id) : null;
    const issues = [
      ...keptIdIssues(parsed.data, published),
      ...removedIdIssues(blockIdChanges(parsed.data, published).removed, body.acceptRemovedBlockIds),
    ];
    if (issues.length) throw validationFailed(issues);
    // A concept has one live home: refused here early; the write under the lock refuses it again if one lands meanwhile.
    const concepts = await this.concepts.check(parsed.data);
    if (concepts.taken.length) {
      log.warn('CONTENT_CONCEPT_TAKEN', `topic ${slug}`, { concepts: concepts.taken.map((t) => t.slug) });
      throw validationFailed(takenIssues(parsed.data, concepts.taken));
    }
    return { check: { placement: r.placement, baseVersionId: base?.id ?? null }, doc: parsed.data, concepts: conceptSpans(parsed.data).length };
  }

  /**
   * A draft stored as v1 (imported before ADR-0008) is checked as v1 field by field, then upgraded and checked as v2.
   * Its stored document and hash stay what the reviewer read; only the check sees the upgrade.
   */
  private asV2(stored: TopicDocument): unknown {
    if ((stored as { schemaVersion?: unknown }).schemaVersion !== 1) return stored;
    const v1 = TopicDocumentShapeV1.safeParse(stored);
    if (!v1.success) throw validationFailed(issuesOf(v1.error));
    try {
      return upgradeV1(v1.data);
    } catch (e) {
      if (e instanceof UpgradeRefused) throw validationFailed([{ path: 'blocks', message: e.message }]);
      throw e;
    }
  }
}
