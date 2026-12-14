import { Inject, Injectable } from '@nestjs/common';
import type { Backlinks, ConceptPlaces, ConceptRebuildResponse } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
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
    const [[home], me] = await Promise.all([this.concepts.homes([slug]), this.study.studyOf(doctorId)]);
    if (!home) throw new AppError('NOT_FOUND', 'This concept is not taught in a live note.');
    const rows = await this.read('CONTENT_CONCEPT_PLACES_FAILED', () => this.concepts.linksTo(slug, me.segment));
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
    const me = await this.study.studyOf(doctorId);
    const rows = await this.read('CONTENT_BACKLINKS_FAILED', () => this.concepts.linksHomedAt(topic, me.segment));
    const mine = firstBy(rows.filter((r) => r.specialtyId === me.specialtyId), (r) => `${r.topic}\u0000${r.sectionId}`);
    return { places: mine.slice(0, SHOWN).map((r) => ({ ...place(r), line: r.line })), total: mine.length };
  }

  /**
   * Writes the concept rows of one live note, or of every live note, again from their signed documents (review M1):
   * after a change to how the rows are derived, no doctor has to sign anything again. Idempotent. A note whose concept
   * another live note teaches keeps its old rows and is reported.
   */
  async rebuild(topic: string | undefined): Promise<ConceptRebuildResponse> {
    const topics = topic ? [topic] : await this.concepts.liveTopics();
    const out: ConceptRebuildResponse = { notes: 0, homes: 0, links: 0, questions: 0, refused: [] };
    for (const t of topics) {
      try {
        const r = await this.concepts.rebuild(t);
        if (!r) continue;
        out.notes++;
        out.homes += r.homes;
        out.links += r.links;
        out.questions += r.questions;
      } catch (e) {
        if (!(e instanceof ConceptTaken)) throw e;
        out.refused.push({ topic: t, slugs: e.taken.map((x) => x.slug) });
        log.warn('CONTENT_CONCEPT_TAKEN', `rebuild of ${t} refused: a concept is taught by another live note`);
      }
    }
    if (topic && !out.notes && !out.refused.length) throw new AppError('NOT_FOUND', 'That note is not live.');
    log.info('CONTENT_CONCEPTS_REBUILT', `${out.notes} notes`, { homes: out.homes, links: out.links, questions: out.questions, refused: out.refused.length });
    return out;
  }

  /** A failed read is logged with its code and answers 500, as any read does; the peek and the note still open. */
  private async read(code: string, f: () => Promise<LinkRow[]>): Promise<LinkRow[]> {
    try {
      return await f();
    } catch (e) {
      log.error(code, e instanceof Error ? e.message.slice(0, 200) : 'unknown', { error: e instanceof Error ? e.name : 'unknown' });
      throw e;
    }
  }
}
