import { Inject, Injectable } from '@nestjs/common';
import { type AdminDraft, conceptSpans, type PackList, type PackLoadBody, type PackTopicDetail } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { lastPublishedOf, learnerState, liveOf } from '../domain/model';
import { packState, sameButConcepts } from '../domain/pack';
import { CONTENT_PACK, type ContentPack } from '../repository/pack';
import { TOPICS, type Actor, type Topics } from '../repository/topics';
import { DraftsService } from './drafts.service';

/** Admin: the repository's reviewed notes, loaded as drafts by name (R1-270, ADR-0037). Nothing here reaches a learner. */
@Injectable()
export class PackService {
  constructor(
    @Inject(CONTENT_PACK) private readonly pack: ContentPack,
    @Inject(TOPICS) private readonly topics: Topics,
    @Inject(DraftsService) private readonly drafts: DraftsService,
  ) {}

  /** Every note of the pack and where it stands against what is stored. Reads no stored document. */
  async list(): Promise<PackList> {
    const [{ entries, unreadable }, stored] = await Promise.all([this.pack.list(), this.topics.list()]);
    const bySlug = new Map(stored.map((s) => [s.topic.slug, s] as const));
    return { topics: entries.map((e) => ({ ...e, state: packState(bySlug.get(e.slug) ?? null, e.contentHash) })), unreadable };
  }

  /** What loading one note would do: the import's own dry run, and whether only concepts change. */
  async detail(slug: string): Promise<PackTopicDetail> {
    const { entry, document } = await this.find(slug);
    const s = await this.topics.find(slug);
    const live = liveOf(s);
    const last = lastPublishedOf(s);
    const [check, lastDoc] = await Promise.all([this.drafts.validate(document), last ? this.topics.document(last.id) : null]);
    return {
      ...entry,
      state: packState(s, entry.contentHash),
      live: live ? { version: live.version, contentHash: live.contentHash } : null,
      learnerState: s ? learnerState(s) : 'unpublished',
      onlyConcepts: lastDoc ? sameButConcepts(document, lastDoc) : null,
      links: conceptSpans(document).length,
      blocks: document.blocks.length,
      issues: check.issues,
      changes: check.summary?.changes ?? null,
      concepts: check.summary?.concepts ?? null,
    };
  }

  /** Imports the pack's note as a draft, if the pack and the live version are still the ones the preview showed. */
  async load(slug: string, body: PackLoadBody, actor: Actor): Promise<AdminDraft> {
    const { entry, document } = await this.find(slug);
    if (entry.contentHash !== body.contentHash) throw new AppError('CONFLICT', `The server now ships another version of "${slug}" than the one previewed. Preview it again.`);
    const s = await this.topics.find(slug);
    if ((liveOf(s)?.contentHash ?? null) !== body.liveHash)
      throw new AppError('CONFLICT', `"${slug}" was signed off or withdrawn since this preview. Preview it again.`);
    const state = packState(s, entry.contentHash);
    if (state === 'live' || state === 'earlier') throw new AppError('CONFLICT', `The server already holds this text of "${slug}"; there is nothing new to load.`);
    return this.drafts.importDraft(document, actor);
  }

  private async find(slug: string) {
    const found = await this.pack.read(slug);
    if (!found) throw new AppError('NOT_FOUND', `This server ships no note "${slug}".`);
    return found;
  }
}
