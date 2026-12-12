import { Inject, Injectable } from '@nestjs/common';
import { SEARCH_CURSOR_MAX, type SearchBody, type SearchQuickResponse, type SearchResponse } from '@skillrx/contracts';
import { ENV, type Env } from '../../../config/env';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { DOCTOR_STUDY, type DoctorStudy } from '../../../platform/study';
import { EmbeddingService } from '../../ai';
import { type QueryVector, SearchReadService } from '../../content';
import { RateWindow } from '../domain/rate-window';

/** Plan M10: cost guards per doctor, per replica. */
const SEARCH_PER_MINUTE = 60;
const QUICK_PER_MINUTE = 120;

/**
 * A doctor's search (R1-23, canon 07): the quick pass while typing (keywords, no model) and the deep pass (keywords
 * and meaning, merged keyword-first), scoped by the server to the doctor's textbook and depth. Meters nothing: opening
 * a result goes through the reader and its meter. One query embedding per search, shared by its sections and pages.
 */
@Injectable()
export class SearchService {
  private readonly quickWindow = new RateWindow(QUICK_PER_MINUTE, 60_000);
  private readonly searchWindow = new RateWindow(SEARCH_PER_MINUTE, 60_000);

  constructor(
    @Inject(SearchReadService) private readonly reads: SearchReadService,
    @Inject(EmbeddingService) private readonly embeddings: EmbeddingService,
    @Inject(DOCTOR_STUDY) private readonly study: DoctorStudy,
    @Inject(ENV) private readonly env: Env,
  ) {}

  async quick(doctorId: string, q: string, now = Date.now()): Promise<SearchQuickResponse> {
    this.limit(this.quickWindow, doctorId, now);
    return this.reads.quick(await this.study.studyOf(doctorId), q);
  }

  async search(doctorId: string, body: SearchBody, now = Date.now()): Promise<SearchResponse> {
    this.limit(this.searchWindow, doctorId, now);
    const scope = await this.study.studyOf(doctorId);
    const offset = body.cursor === undefined ? 0 : Number(body.cursor);
    if (!Number.isInteger(offset) || offset < 0 || offset > SEARCH_CURSOR_MAX) throw new AppError('VALIDATION_FAILED', 'That page of results is not valid. Search again.');
    const book = await this.reads.bookTitle(scope.specialtyId);
    const unavailable = { state: 'unavailable' as const, items: [], next: null };
    const want = (s: 'notes' | 'questions') => body.scope === 'all' || body.scope === s;
    if (!want('notes') && !want('questions')) {
      // Concepts (R1-20) and saves (R1-22) are not built yet: their section says so, nothing fails.
      return { book, degraded: false, [body.scope]: unavailable };
    }
    // One embedding, started now and shared: the keyword legs never wait for it.
    const embedding = this.embeddings.query('search', body.q, now);
    const vector: Promise<QueryVector | null> = embedding.then((e) => (e.ok ? { vector: e.vector, model: this.env.GEMINI_EMBED_MODEL } : null));
    const page = { preview: body.scope === 'all', offset };
    const [notes, questions] = await Promise.all([
      want('notes') ? this.reads.notes(scope, body.q, vector, page) : null,
      want('questions') ? this.reads.questions(scope, body.q, vector, page) : null,
    ]);
    const embedded = await embedding;
    const degraded = !embedded.ok || !!notes?.meaningFailed || !!questions?.meaningFailed;
    if (degraded) log.info('SEARCH_DEGRADED', 'search ran on keywords only', { code: embedded.ok ? 'SEARCH_MEANING_LEG_FAILED' : embedded.code });
    const wire = <T>(s: { state: 'ok' | 'no_match' | 'unavailable'; items: T[]; next: string | null } | null) => (s ? { state: s.state, items: s.items, next: s.next } : undefined);
    return {
      book,
      degraded,
      ...(notes ? { notes: wire(notes) } : {}),
      ...(questions ? { questions: wire(questions) } : {}),
      ...(body.scope === 'all' ? { concepts: unavailable, saved: unavailable } : {}),
    };
  }

  private limit(w: RateWindow, doctorId: string, now: number): void {
    if (w.take(doctorId, now)) return;
    log.warn('SEARCH_RATE_LIMITED', 'too many searches in a minute');
    throw new AppError('RATE_LIMITED', 'That is a lot of searching in a minute. Wait a moment and try again.');
  }
}
