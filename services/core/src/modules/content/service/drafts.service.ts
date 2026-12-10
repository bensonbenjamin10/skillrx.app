import { Inject, Injectable } from '@nestjs/common';
import { TopicDocument, type AdminDraft, type AdminTopicDetail, type ValidateResponse } from '@skillrx/contracts';
import { issuesOf } from '../../../platform/contract';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { blockIdChanges } from '../domain/document';
import { decideDiscard, decideImport, decideReplace } from '../domain/lifecycle';
import { draftOf, liveOf, type TopicState } from '../domain/model';
import { CATALOGUE, type Catalogue } from '../repository/catalogue';
import { TOPICS, type Actor, type MutateResult, type Topics } from '../repository/topics';
import { resolveDocument } from './placement';
import { toDetail, toSummary } from './wire';

/** Admin: drafts of topic notes. Import, check, replace and discard; nothing here reaches a learner. */
@Injectable()
export class DraftsService {
  constructor(
    @Inject(TOPICS) private readonly topics: Topics,
    @Inject(CATALOGUE) private readonly catalogue: Catalogue,
  ) {}

  /** A dry run: every problem with its path, or what the import would write. Writes nothing. */
  async validate(body: unknown): Promise<ValidateResponse> {
    const parsed = TopicDocument.safeParse(body);
    if (!parsed.success) return { valid: false, issues: issuesOf(parsed.error), summary: null };
    const doc = parsed.data;
    const r = await resolveDocument(this.catalogue, doc);
    if (!r.ok) return { valid: false, issues: r.issues, summary: null };
    const live = await this.liveDocument(await this.topics.find(doc.topic.slug));
    return {
      valid: true,
      issues: [],
      summary: {
        slug: doc.topic.slug,
        contentHash: r.draft.contentHash,
        blocks: doc.blocks.length,
        questions: doc.questions.length,
        cards: doc.cards.length,
        changes: blockIdChanges(doc, live),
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
    if (doc.topic.slug !== slug)
      throw new AppError('VALIDATION_FAILED', `topic.slug: "${doc.topic.slug}" does not match "${slug}"`, [{ path: 'topic.slug', message: `must be "${slug}"` }]);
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

  private async resolve(doc: TopicDocument) {
    const r = await resolveDocument(this.catalogue, doc);
    if (!r.ok) throw new AppError('VALIDATION_FAILED', r.issues.map((i) => `${i.path}: ${i.message}`).join('; '), r.issues);
    return r;
  }

  private ok(res: MutateResult, code: string, slug: string): TopicState {
    if (!res.ok) throw new AppError(res.refusal.code, res.refusal.message);
    if (res.changed) log.info(code, `topic ${slug}`);
    return res.state;
  }

  private async liveDocument(s: TopicState | null) {
    const live = liveOf(s);
    return live ? this.topics.document(live.id) : null;
  }

  private async draftView(s: TopicState): Promise<AdminDraft> {
    const d = draftOf(s);
    if (!d) throw new AppError('NOT_FOUND', `"${s.topic.slug}" has no draft.`);
    const document = await this.topics.document(d.id);
    if (!document) throw new AppError('INTERNAL', `draft ${d.id} has no document`);
    return {
      topic: toSummary(s),
      draft: { version: d.version, contentHash: d.contentHash, updatedAt: d.updatedAt.toISOString(), document },
      changes: blockIdChanges(document, await this.liveDocument(s)),
    };
  }
}
