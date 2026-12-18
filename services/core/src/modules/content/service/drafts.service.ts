import { Inject, Injectable } from '@nestjs/common';
import type { AdminDraft, AdminTopicDetail, TopicDocument, ValidateResponse } from '@skillrx/contracts';
import { issuesOf } from '../../../platform/contract';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { blockIdChanges, keptIdIssues } from '../domain/document';
import { decideDiscard, decideImport, decideReplace } from '../domain/lifecycle';
import { draftOf, lastPublishedOf, type TopicState } from '../domain/model';
import { CATALOGUE, type Catalogue } from '../repository/catalogue';
import { TOPICS, type Actor, type MutateResult, type Topics } from '../repository/topics';
import { MAX_ISSUES, validationFailed as failed } from './issues';
import { resolveDocument } from './placement';
import { DOCUMENT_SCHEMA, type DocumentSchema } from './rules';
import { toDetail, toSummary } from './wire';
import { ConceptsService } from './concepts.service';


/** Admin: drafts of topic notes. Import, check, replace and discard; nothing here reaches a learner. */
@Injectable()
export class DraftsService {
  constructor(
    @Inject(TOPICS) private readonly topics: Topics,
    @Inject(CATALOGUE) private readonly catalogue: Catalogue,
    /** The document schema with this deployment's rules; controllers parse import bodies with it. */
    @Inject(DOCUMENT_SCHEMA) readonly schema: DocumentSchema,
    @Inject(ConceptsService) private readonly concepts: ConceptsService,
  ) {}

  /** A dry run: up to 50 problems with their paths, or what the import would write. Writes nothing. */
  async validate(body: unknown): Promise<ValidateResponse> {
    const parsed = this.schema.safeParse(body);
    if (!parsed.success) return { valid: false, issues: issuesOf(parsed.error).slice(0, MAX_ISSUES), summary: null };
    const doc = parsed.data;
    const r = await resolveDocument(this.catalogue, doc);
    if (!r.ok) return { valid: false, issues: r.issues, summary: null };
    const published = await this.publishedDocument(await this.topics.find(doc.topic.slug));
    const kept = keptIdIssues(doc, published);
    if (kept.length) return { valid: false, issues: kept.slice(0, MAX_ISSUES), summary: null };
    return {
      valid: true,
      issues: [],
      summary: {
        slug: doc.topic.slug,
        contentHash: r.draft.contentHash,
        blocks: doc.blocks.length,
        questions: doc.questions.length,
        cards: doc.cards.length,
        changes: blockIdChanges(doc, published),
        concepts: await this.concepts.check(doc),
      },
    };
  }

  /** POST import: a new draft (and the topic, the first time). The same document again is a retry. */
  async importDraft(doc: TopicDocument, actor: Actor, now = new Date()): Promise<AdminDraft> {
    const r = await this.resolve(doc);
    const res = await this.topics.mutate(doc.topic.slug, (s) => decideImport(s, r.draft, r.placement), actor, now);
    return this.draftView(this.ok(res, 'CONTENT_DRAFT_IMPORTED', doc.topic.slug));
  }

  /** PUT draft: replaces the topic's draft with this document. */
  async replaceDraft(slug: string, doc: TopicDocument, actor: Actor, now = new Date()): Promise<AdminDraft> {
    if (doc.topic.slug !== slug) throw failed([{ path: 'topic.slug', message: `must be "${slug}"` }]);
    const r = await this.resolve(doc);
    const res = await this.topics.mutate(slug, (s) => decideReplace(s, r.draft, r.placement), actor, now);
    return this.draftView(this.ok(res, 'CONTENT_DRAFT_REPLACED', slug));
  }

  async getDraft(slug: string): Promise<AdminDraft> {
    const s = await this.topics.find(slug);
    if (!s) throw new AppError('NOT_FOUND', `No topic "${slug}".`);
    return this.draftView(s);
  }

  /** DELETE draft: cancels it. Learners never saw it; the live version (if any) is untouched. */
  async discardDraft(slug: string, actor: Actor, now = new Date()): Promise<AdminTopicDetail> {
    const res = await this.topics.mutate(slug, (s) => decideDiscard(s, slug), actor, now);
    return toDetail(this.ok(res, 'CONTENT_DRAFT_DISCARDED', slug));
  }

  /**
   * Placement and provenance, and the id rules against the last published version: a kept block keeps its type, a
   * kept question its answer and options. Publish checks these again under the review; here they fail early.
   */
  private async resolve(doc: TopicDocument) {
    const r = await resolveDocument(this.catalogue, doc);
    if (!r.ok) throw failed(r.issues);
    const kept = keptIdIssues(doc, await this.publishedDocument(await this.topics.find(doc.topic.slug)));
    if (kept.length) throw failed(kept);
    return r;
  }

  private ok(res: MutateResult, code: string, slug: string): TopicState {
    if (!res.ok) throw new AppError(res.refusal.code, res.refusal.message);
    if (res.changed) log.info(code, `topic ${slug}`);
    return res.state;
  }

  private async publishedDocument(s: TopicState | null) {
    const p = lastPublishedOf(s);
    return p ? this.topics.document(p.id) : null;
  }

  private async draftView(s: TopicState): Promise<AdminDraft> {
    const d = draftOf(s);
    if (!d) throw new AppError('NOT_FOUND', `"${s.topic.slug}" has no draft.`);
    const document = await this.topics.document(d.id);
    if (!document) throw new AppError('INTERNAL', `draft ${d.id} has no document`);
    return {
      topic: toSummary(s),
      draft: { version: d.version, contentHash: d.contentHash, updatedAt: d.updatedAt.toISOString(), document },
      changes: blockIdChanges(document, await this.publishedDocument(s)),
      concepts: await this.concepts.check(document),
    };
  }
}
