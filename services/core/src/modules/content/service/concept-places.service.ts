import { Inject, Injectable } from '@nestjs/common';
import type { Backlinks, ConceptPlaces, ConceptRebuildResponse, ConceptRowsStatus } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { pgCode } from '../../../platform/pg-code';
import { log } from '../../../platform/log';
import { DOCTOR_STUDY, type DoctorStudy } from '../../../platform/study';
import { ConceptTaken } from '../domain/concepts';
import { CONCEPTS, type Concepts, type LinkRow } from '../repository/concepts';

/** At most this many rows of "Also in" and of the backlinks (the contract's cap); the totals count them all. */
const SHOWN = 20;

/** The first row of each key, in the order given (book order). */
function firstBy(rows: readonly LinkRow[], key: (r: LinkRow) => string): LinkRow[] {
  const seen = new Set<string>();
  return rows.filter((r) => {
    const k = key(r);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

const place = (r: LinkRow) => ({ topic: r.topic, title: r.title, section: r.section, block: r.blockId, part: r.part });

/**
 * Where a concept comes up (R1-20c): "Also in" on its peek, and the backlinks at the end of its home note. Read from
 * the rows written at sign-off, at her depth (the reader's rule) and, for other notes, only in her book (the
 * specialty she learns on). Neither touches the meter: nothing opens until she opens a note.
 */
@Injectable()
export class ConceptPlacesService {
  constructor(
    @Inject(CONCEPTS) private readonly concepts: Concepts,
    @Inject(DOCTOR_STUDY) private readonly study: DoctorStudy,
  ) {}

  /** "Also in": the sections of `from` linking it, and one row per other note; never its home. NOT_FOUND with no live home. */
  async places(doctorId: string, slug: string, from: string | undefined): Promise<ConceptPlaces> {
    const [[home], me] = await this.read('CONTENT_CONCEPT_PLACES_FAILED', () => Promise.all([this.concepts.homes([slug]), this.study.studyOf(doctorId)]));
    if (!home) throw new AppError('NOT_FOUND', 'This concept is not taught in a live note.');
    // Her book, and the note she reads whatever its book: the filter is in the read (review L1).
    const rows = await this.read('CONTENT_CONCEPT_PLACES_FAILED', () => this.concepts.linksTo(slug, me, from));
    const here = from ? firstBy(rows.filter((r) => r.topic === from), (r) => r.sectionId) : [];
    const others = firstBy(rows.filter((r) => r.topic !== from && r.topic !== home.topic && r.specialtyId === me.specialtyId), (r) => r.topic);
    return {
      inThisNote: here.map((r) => ({ section: r.section, block: r.blockId, part: r.part })),
      otherNotes: others.slice(0, SHOWN).map(place),
      otherNotesTotal: others.length,
    };
  }

  /** The note's backlinks: links in other notes of her book to the concepts it teaches, one per (note, section). */
  async backlinks(doctorId: string, topic: string): Promise<Backlinks> {
    const rows = await this.read('CONTENT_BACKLINKS_FAILED', async () => this.concepts.linksHomedAt(topic, await this.study.studyOf(doctorId)));
    const mine = firstBy(rows, (r) => `${r.topic}\u0000${r.sectionId}`);
    return { places: mine.slice(0, SHOWN).map((r) => ({ ...place(r), line: r.line })), total: mine.length };
  }

  /**
   * Writes the concept rows of one live note, or of every live note, again from their signed documents (review M1):
   * after a change to how the rows are derived, no doctor has to sign anything again. Idempotent. A note whose concept
   * another live note teaches keeps its old rows and is reported; one that fails otherwise is logged with its code,
   * reported, and the others go on (review M1 of R1-20c). Refused notes get one more try at the end, since a note
   * rewritten after them may have given the concept up (L5).
   */
  async rebuild(adminId: string, topic: string | undefined): Promise<ConceptRebuildResponse> {
    const topics = topic ? [topic] : await this.concepts.liveTopics();
    const out: ConceptRebuildResponse = { notes: 0, homes: 0, links: 0, questions: 0, refused: [], failed: [] };
    let refused: ConceptRebuildResponse['refused'] = [];
    for (const pass of [0, 1]) {
      const todo = pass ? refused.map((r) => r.topic) : topics;
      refused = [];
      for (const t of todo) {
        const r = await this.rebuildOne(t, out, refused);
        if (r === 'notLive' && topic) throw new AppError('NOT_FOUND', 'That note is not live.');
      }
      if (!refused.length || topic) break;
    }
    out.refused = refused;
    for (const r of refused) log.warn('CONTENT_CONCEPT_TAKEN', `rebuild of ${r.topic} refused: a concept is taught by another live note`, { slugs: r.slugs.join(',') });
    log.info('CONTENT_CONCEPTS_REBUILT', `${out.notes} notes`, { adminId, topic: topic ?? 'all', homes: out.homes, links: out.links, questions: out.questions, refused: out.refused.length, failed: out.failed.length });
    return out;
  }

  /** The concept rows of live notes against their documents: what `check_concepts` shows after a rebuild. */
  async rowsStatus(topic: string | undefined): Promise<ConceptRowsStatus> {
    const [rows, all] = await Promise.all([this.concepts.rowCounts(topic), topic ? undefined : this.concepts.liveTopics()]);
    if (!rows) throw new AppError('NOT_FOUND', 'That note is not live.');
    const sum = (k: 'homes' | 'links' | 'questions') => rows.reduce((n, r) => n + r[k], 0);
    return {
      liveNotes: all?.length ?? rows.length,
      teaching: rows.filter((r) => r.declared > 0).length,
      homes: sum('homes'),
      links: sum('links'),
      questions: sum('questions'),
      behind: rows.filter((r) => r.homes < r.declared).map(({ topic: t, declared, homes }) => ({ topic: t, declared, homes })),
    };
  }

  private async rebuildOne(t: string, out: ConceptRebuildResponse, refused: ConceptRebuildResponse['refused']): Promise<'done' | 'notLive' | 'refused' | 'failed'> {
    try {
      const r = await this.concepts.rebuild(t);
      if (!r) return 'notLive';
      out.notes++;
      out.homes += r.homes;
      out.links += r.links;
      out.questions += r.questions;
      return 'done';
    } catch (e) {
      if (e instanceof ConceptTaken) {
        refused.push({ topic: t, slugs: e.taken.map((x) => x.slug) });
        return 'refused';
      }
      const code = e instanceof AppError ? e.code : 'CONTENT_CONCEPTS_REBUILD_FAILED';
      // The code and the error's kind, never its message: a driver's message can carry a document's text.
      log.error('CONTENT_CONCEPTS_REBUILD_FAILED', `rebuild of ${t} failed`, { code, pg: pgCode(e), error: e instanceof Error ? e.name : 'unknown' });
      out.failed.push({ topic: t, code });
      return 'failed';
    }
  }

  /** A failed read is logged with its code and answers 500, as any read does; the peek and the note still open. */
  private async read<T>(code: string, f: () => Promise<T>): Promise<T> {
    try {
      return await f();
    } catch (e) {
      log.error(code, 'read failed', { pg: pgCode(e), error: e instanceof Error ? e.name : 'unknown' });
      throw e;
    }
  }
}
