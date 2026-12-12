import { Inject, Injectable } from '@nestjs/common';
import type { SearchProbeBody, SearchProbeHit, SearchProbeResponse } from '@skillrx/contracts';
import { ENV, type Env } from '../../../config/env';
import { DOCTOR_STUDY, type DoctorStudy } from '../../../platform/study';
import { EmbeddingService } from '../../ai';
import { MEANING_FLOOR, SearchReadService } from './search-read.service';

const LEG_ROWS = 12;
const EXCERPT = 180;

/**
 * Admin: one query against the index, leg by leg, with every meaning hit's distance (ADR-0014; the PR 52 review's
 * "tune the floor on real questions"). The same reads a doctor's search uses, for a named specialty and depth (or the admin's own); never
 * a doctor's route, since distances are not for doctors.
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
    const embedded = await this.embeddings.query('search.probe', b.q);
    const { keyword, meaning } = await this.reads.legs(scope, b.q, embedded.ok ? { vector: embedded.vector, model } : null, LEG_ROWS);
    const hits = new Map<string, SearchProbeHit>();
    const base = (r: { topicSlug: string; anchorId: string; blockType: string; section: string | null; text: string }) => {
      const flat = r.text.replace(/\s+/g, ' ').trim();
      return { topic: r.topicSlug, block: r.anchorId, blockType: r.blockType, section: r.section, excerpt: flat.length > EXCERPT ? `${flat.slice(0, EXCERPT - 1)}…` : flat };
    };
    for (const r of meaning ?? []) hits.set(r.key, { ...base(r), distance: Math.round(r.distance * 1000) / 1000, keyword: null, shown: r.distance <= MEANING_FLOOR });
    for (const r of keyword ?? []) {
      const had = hits.get(r.key);
      hits.set(r.key, { ...(had ?? { ...base(r), distance: null }), keyword: r.strong ? 'strong' : 'weak', shown: true });
    }
    // Nearest by meaning first, then keyword-only hits (strong before weak).
    const order = (h: SearchProbeHit) => (h.distance !== null ? h.distance : h.keyword === 'strong' ? 3 : 4);
    return { ...scope, model, floor: MEANING_FLOOR, embedded: embedded.ok && meaning !== null, hits: [...hits.values()].sort((a, z) => order(a) - order(z)) };
  }
}
