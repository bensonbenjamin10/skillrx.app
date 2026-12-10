import { Inject, Injectable } from '@nestjs/common';
import { TopicDocument, type AdminTopicDetail, type AuditList, type PublishBody } from '@skillrx/contracts';
import type { z } from 'zod';
import { issuesOf } from '../../../platform/contract';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { decidePublish, decideWithdraw, type Placement } from '../domain/lifecycle';
import { draftOf } from '../domain/model';
import { CATALOGUE, type Catalogue } from '../repository/catalogue';
import { TOPICS, type Actor, type Topics } from '../repository/topics';
import { resolveDocument } from './placement';
import { toDetail, toSummary } from './wire';

/** Admin: the doctor's sign-off that publishes a draft (D-19), withdrawal, and the views around them. */
@Injectable()
export class PublishingService {
  constructor(
    @Inject(TOPICS) private readonly topics: Topics,
    @Inject(CATALOGUE) private readonly catalogue: Catalogue,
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
   * Signs off the draft whose hash the reviewer read, as the calling admin, and makes it the live version. The draft
   * is checked again first (schema and placement), so nothing invalid goes live even if the rules tightened since.
   */
  async publish(slug: string, body: PublishBody, actor: Actor, now = new Date()): Promise<AdminTopicDetail> {
    const placement = await this.placementOf(slug, body.contentHash);
    const res = await this.topics.mutate(slug, (s) => decidePublish(s, slug, body, placement), actor, now);
    if (!res.ok) throw new AppError(res.refusal.code, res.refusal.message);
    if (res.changed) log.info('CONTENT_PUBLISHED', `topic ${slug}`, { reviewer: body.reviewer });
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
   * Where the draft being signed off goes. Only the draft with the reviewed hash is looked at: any other state is
   * left to the decision under the lock (a retry, a changed draft, no draft), so this returns null there.
   */
  private async placementOf(slug: string, contentHash: string): Promise<Placement | null> {
    const s = await this.topics.find(slug);
    const d = draftOf(s);
    if (!d || d.contentHash !== contentHash) return null;
    const doc = await this.topics.document(d.id);
    const parsed = TopicDocument.safeParse(doc);
    if (!parsed.success) {
      const issues = issuesOf(parsed.error);
      throw new AppError('VALIDATION_FAILED', `The draft no longer passes the content rules: ${issues[0]!.path}: ${issues[0]!.message}`, issues);
    }
    const r = await resolveDocument(this.catalogue, parsed.data);
    if (!r.ok) throw new AppError('VALIDATION_FAILED', r.issues.map((i) => `${i.path}: ${i.message}`).join('; '), r.issues);
    return r.placement;
  }
}
