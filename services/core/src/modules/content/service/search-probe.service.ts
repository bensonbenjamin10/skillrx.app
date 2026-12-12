import { Inject, Injectable } from '@nestjs/common';
import type { SearchProbeBody, SearchProbeResponse } from '@skillrx/contracts';
import { ENV, type Env } from '../../../config/env';
import { DOCTOR_STUDY, type DoctorStudy } from '../../../platform/study';
import { EmbeddingService } from '../../ai';
import { probeHits } from '../domain/search-probe';
import { MEANING_FLOOR, SearchReadService } from './search-read.service';

/** Blocks listed per leg. */
const EACH = 12;
/** Meaning rows read: a table is a passage per row, so more rows than blocks are needed. */
const MEANING_ROWS = 60;
const EXCERPT = 180;

/**
 * Admin: one phrase against the index, leg by leg, with every listed block's distance (ADR-0014; the PR 52 review's
 * "tune the floor on real questions"). The same reads a doctor's search uses, for a named specialty and depth (or the
 * admin's own); never a doctor's route, since distances are not for doctors.
 */
@Injectable()
export class SearchProbeService {
  constructor(
    @Inject(SearchReadService) private readonly reads: SearchReadService,
    @Inject(EmbeddingService) private readonly embeddings: EmbeddingService,
    @Inject(DOCTOR_STUDY) private readonly study: DoctorStudy,
    @Inject(ENV) private readonly env: Env,
  ) {}

  async probe(adminId: string, b: SearchProbeBody): Promise<SearchProbeResponse> {
    const model = this.env.GEMINI_EMBED_MODEL;
    // No specialty named: the admin's own, as their own search would be scoped.
    const own = b.specialtyId ? null : await this.study.studyOf(adminId);
    const scope = { specialtyId: b.specialtyId ?? own!.specialtyId, segment: b.segment ?? own?.segment ?? null };
    const head = { ...scope, model, floor: MEANING_FLOOR };
    const book = await this.reads.bookTitle(scope.specialtyId);
    // Nothing published there (or a mistyped id): said so, and no model call is spent on it.
    if (book === null) return { ...head, book, embedded: false, meaningFailed: false, keywordFailed: false, hits: [] };
    const embedded = await this.embeddings.query('search.probe', b.q);
    const { keyword, meaning } = await this.reads.legs(scope, b.q, embedded.ok ? { vector: embedded.vector, model } : null, MEANING_ROWS);
    const hits = probeHits(keyword ?? [], meaning ?? [], MEANING_FLOOR, EACH).map((h) => {
      const flat = h.row.text.replace(/\s+/g, ' ').trim();
      return {
        topic: h.row.topicSlug,
        block: h.row.anchorId,
        part: h.row.part,
        blockType: h.row.blockType,
        section: h.row.section,
        excerpt: flat.length > EXCERPT ? `${flat.slice(0, EXCERPT - 1)}…` : flat,
        distance: h.distance,
        keyword: h.keyword,
        shown: h.shown,
      };
    });
    return { ...head, book, embedded: embedded.ok, meaningFailed: embedded.ok && meaning === null, keywordFailed: keyword === null, hits };
  }
}
