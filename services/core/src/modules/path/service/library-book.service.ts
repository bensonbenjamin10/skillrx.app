import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { type BookMap, canonicalLibraryContents, LIBRARY_OWN_SUBJECT, type LibraryContentsResponse, type LibraryHomeResponse, type LibraryPartResponse, type LibraryStatesResponse, tocOfBook } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { READING_ALLOWANCE, type ReadingAllowance } from '../../../platform/reading';
import { CatalogueService } from '../../curriculum';
import { ShelfService } from '../../learning';
import { joinBooks } from '../domain/plan-map';
import { type BookInput, contentsFrom, emptyHome, homeFrom, partFrom, statesFrom } from '../domain/library-book';
import { LaidPlanService, type SavedGoal } from './laid-plan.service';
import { PlanSources, topicsOf } from './plan-sources.service';

/** Who asks and for what: the doctor's goal, the subject, and the book by its slug when one was named. */
interface Place {
  mine: SavedGoal;
  subject: BookInput['subject'];
  own: boolean;
  slug: string | null;
}
/** The book asked for, and every book of its subject with live notes. */
interface Books {
  book: BookMap;
  all: BookMap[];
  /** The plan, when choosing the book already laid it. */
  laid?: Laid;
}
type Laid = Awaited<ReturnType<LaidPlanService['lay']>>;

/** Every note metered: the contract's default, for the states route and when billing cannot answer. */
const everyNote = (): boolean => true;

/**
 * The Library at full-book scale (R1-95): Home, one part, the book's contents for Find, and the doctor's states.
 * Each request reads the subject's whole books ONCE through content's service, lays the plan over that same read (the planner
 * Today uses, so "today" and every minute agree with Today and the Path), and asks learning for the doctor's shelf.
 * A fixed number of queries whatever the size of the book. Every answer is null until onboarding is finished, or
 * while the goal cannot be planned (the same doctors Today has no plan for).
 */
@Injectable()
export class LibraryBookService {
  constructor(
    @Inject(LaidPlanService) private readonly plans: LaidPlanService,
    @Inject(CatalogueService) private readonly catalogue: CatalogueService,
    @Inject(PlanSources) private readonly sources: PlanSources,
    @Inject(ShelfService) private readonly shelves: ShelfService,
    @Inject(READING_ALLOWANCE) private readonly reading: ReadingAllowance,
  ) {}

  async home(doctorId: string, subjectParam: string, now = new Date()): Promise<LibraryHomeResponse> {
    const at = await this.place(doctorId, subjectParam, now);
    if (!at) return { home: null };
    const shelf = await this.booksAt(doctorId, at);
    if (!shelf) return { home: emptyHome(at.subject, at.own, await this.elsewhere(at.subject.id)) };
    return { home: homeFrom(await this.input(doctorId, at, shelf, true), hash(contentsFrom(shelf.book))) };
  }

  async part(doctorId: string, subjectParam: string, number: number, now = new Date()): Promise<LibraryPartResponse> {
    const at = await this.place(doctorId, subjectParam, now);
    if (!at) return { part: null };
    const part = partFrom(await this.input(doctorId, at, await this.bookOf(doctorId, at), true), number);
    if (!part) throw new AppError('NOT_FOUND', 'No such part in this book.');
    return { part };
  }

  /** The same for every doctor: once the book is known (their own plan may choose it, `booksAt`) nothing of theirs is read. */
  async contents(doctorId: string, subjectParam: string, now = new Date()): Promise<LibraryContentsResponse> {
    const at = await this.place(doctorId, subjectParam, now);
    if (!at) return { contents: null };
    const contents = contentsFrom((await this.bookOf(doctorId, at)).book);
    return { contents: { hash: hash(contents), ...contents } };
  }

  async states(doctorId: string, subjectParam: string, now = new Date()): Promise<LibraryStatesResponse> {
    const at = await this.place(doctorId, subjectParam, now);
    if (!at) return { states: null };
    // States rows carry no `metered`, so billing is not asked (review m2).
    return { states: statesFrom(await this.input(doctorId, at, await this.bookOf(doctorId, at), false)) };
  }

  /**
   * The doctor's goal and what was asked for: `own`, a specialty id, or the slug of one book with live notes (its
   * subject is then the book's, ADR-0040). Null: no plan yet.
   */
  private async place(doctorId: string, asked: string, now: Date): Promise<Place | null> {
    const mine = await this.plans.saved(doctorId, now);
    if (!mine) return null;
    const ownId = this.catalogue.learningSpecialtyId(mine.goal.specialtyId);
    const named = this.catalogue.specialty(asked === LIBRARY_OWN_SUBJECT ? ownId : asked);
    const subject = named ?? this.catalogue.specialty((await this.sources.specialtyOfBook(asked)) ?? '');
    if (!subject) throw new AppError('NOT_FOUND', 'No such subject.');
    return { mine, subject: { id: subject.id, name: subject.name, textbook: subject.textbook }, own: subject.id === ownId, slug: named ? null : asked };
  }

  /**
   * The subject's books with live notes, and the one asked for. When none is named: the one that holds today's topic,
   * or the next one the plan reaches, else the first (ADR-0040), the same on all four routes. Null: nothing is published.
   */
  private async booksAt(doctorId: string, at: Place): Promise<Books | null> {
    const all = await this.sources.books(at.subject.id);
    if (at.slug === null && at.own && all.length > 1) {
      const laid = await this.lay(doctorId, at, all);
      // With today's reading done or a day off there is no today's topic; the next one keeps the book from changing.
      const next = laid.plan.current?.slug;
      return { book: all.find((b) => b.chapters.some((c) => c.topics.some((t) => t.slug === next))) ?? all[0]!, all, laid };
    }
    const book = at.slug === null ? all[0] : all.find((b) => b.book.slug === at.slug);
    return book ? { book, all } : null;
  }

  private lay(doctorId: string, at: Place, all: BookMap[]): Promise<Laid> {
    return this.plans.lay(doctorId, at.mine.goal, at.mine.when, at.subject.id, null, { map: joinBooks(all.map(tocOfBook)) });
  }

  private async bookOf(doctorId: string, at: Place): Promise<Books> {
    const books = await this.booksAt(doctorId, at);
    if (!books) throw new AppError('NOT_FOUND', 'Nothing is published for this subject yet.');
    return books;
  }

  /**
   * The plan laid over the books just read, the doctor's shelf for their notes only, and, when `metering` (Home
   * and a part, whose rows carry `metered`), which notes billing meters for them now (asked once, beside the shelf,
   * whatever the number of rows: R1-186). Otherwise every note reads as metered, the contract's safe default.
   */
  private async input(doctorId: string, at: Place, { book, all, laid: done }: Books, metering: boolean): Promise<BookInput> {
    const laid = done ?? (await this.lay(doctorId, at, all));
    const [shelf, metered] = await Promise.all([
      this.shelves.shelf(doctorId, { slugs: laid.topics.map((t) => t.slug), finished: laid.finished, segment: at.mine.goal.segment }),
      metering ? this.metering(doctorId, at.mine.when.at) : everyNote,
    ]);
    return { subject: at.subject, own: at.own, book, books: all, plan: laid.plan, shelf, metered };
  }

  /**
   * Billing's answer, or, if it cannot give one, every note metered (review m1): the Library stays up and never
   * promises free reading the server may refuse. The same choice `LaidPlanService.lay` makes for the allowance.
   */
  private metering(doctorId: string, now: Date): Promise<(topicSlug: string) => boolean> {
    return this.reading.metering(doctorId, now).catch((e: unknown) => {
      log.error('LIBRARY_METERING_UNAVAILABLE', 'which notes are metered could not be read; every Library row says metered', { error: e instanceof Error ? e.message : String(e) });
      return everyNote;
    });
  }

  /** While a subject has no notes: the pilot subject, when it is another one and has notes to open meanwhile. */
  private async elsewhere(subjectId: string): Promise<{ id: string; name: string; notes: number } | null> {
    const pilot = this.catalogue.specialty(this.catalogue.defaultSpecialtyId());
    if (!pilot || pilot.id === subjectId) return null;
    const notes = topicsOf(await this.sources.map(pilot.id)).length;
    return notes ? { id: pilot.id, name: pilot.name, notes } : null;
  }
}

/** The contents' name: the SHA-256 of everything in them, as the contract defines it. */
const hash = (contents: Parameters<typeof canonicalLibraryContents>[0]): string => createHash('sha256').update(canonicalLibraryContents(contents)).digest('hex');
