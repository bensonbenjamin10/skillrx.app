import { Inject, Injectable } from '@nestjs/common';
import { type BookContentsFile, CONTENTS_PREVIEW_WARNINGS, type ContentsImportBody, type ContentsImportResult, contentsIssues, type ContentsPreview, type StoredBookContents } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { importWarnings, nothingToImport, planImport, previewChapters, type StoredContents, type StoredNote } from '../domain/contents-import';
import { BOOK_CONTENTS, type BookContentsStore } from '../repository/contents';
import type { Actor } from '../repository/topics';
import { hashContents, hashStoredContents } from './hash';
import { REVIEWED, type ReviewedContents } from './reviewed-contents';

/**
 * Admin: a book's numbered contents, imported whole from its reviewed file in two steps (R1-94). The preview says
 * what would change and writes nothing; the import writes it in one transaction, for the file and the stored state
 * the preview was made of. Notes are never touched, and nothing is deleted.
 */
@Injectable()
export class ContentsImportService {
  constructor(
    @Inject(BOOK_CONTENTS) private readonly store: BookContentsStore,
    @Inject(REVIEWED) private readonly reviewed: ReviewedContents,
  ) {}

  /**
   * A file the schema passed may still break a rule (a gap in the numbers, a page that falls back), and must be the
   * reviewed file this build records for the book: nothing else reaches learners, whoever sends it. Answers its hash.
   */
  private check(slug: string, file: BookContentsFile): string {
    if (file.slug !== slug) throw new AppError('VALIDATION_FAILED', `The file is for the book "${file.slug}", not "${slug}".`, [{ path: 'slug', message: `expected "${slug}"` }]);
    const issues = contentsIssues(file);
    if (issues.length) throw new AppError('VALIDATION_FAILED', `The contents file breaks ${issues.length} rule(s): ${issues[0]!.path}: ${issues[0]!.message}`, issues.slice(0, 100));
    const hash = hashContents(file);
    const recorded = this.reviewed.get(slug);
    if (!recorded) throw new AppError('VALIDATION_FAILED', `This build records no reviewed contents file for "${slug}".`, [{ path: 'slug', message: 'no reviewed contents file is recorded for this book' }]);
    // The right hash is not said back: whoever sent a copy must go and read the file again, not adjust to an answer.
    if (hash !== recorded)
      throw new AppError('VALIDATION_FAILED', `This is not the reviewed contents file of "${slug}". Send the file exactly as it is in the repository; never retype or shorten it.`, [{ path: 'parts', message: 'does not hash to the reviewed file' }]);
    return hash;
  }

  private previewOf(slug: string, hash: string, file: BookContentsFile, stored: StoredContents, notes: StoredNote[]): ContentsPreview {
    const plan = planImport(stored, file);
    const warnings = importWarnings(file, plan, notes);
    return {
      book: slug,
      hash,
      base: hashStoredContents(stored, notes),
      unchanged: nothingToImport(plan),
      counts: plan.counts,
      parts: [...plan.parts.add.map((p) => ({ ...p, was: null })), ...plan.parts.rename].sort((a, b) => a.number - b.number),
      ...previewChapters(stored, file, plan, notes),
      warnings: warnings.slice(0, CONTENTS_PREVIEW_WARNINGS),
      warningsLeftOut: Math.max(0, warnings.length - CONTENTS_PREVIEW_WARNINGS),
    };
  }

  /** The book as stored. Refuses a file of placeholder pages for a book that says its pages are the print's: learners would see them. */
  private async bookFor(slug: string, file: BookContentsFile) {
    const found = await this.store.read(slug);
    if (!found) throw new AppError('NOT_FOUND', `No book "${slug}". PUT it first.`);
    if (file.pagesVerified === false && found.pagesVerified)
      throw new AppError('VALIDATION_FAILED', `The file says its pages are not verified, and the book "${slug}" says they are. Save the book with pagesVerified false first.`, [{ path: 'pagesVerified', message: 'the book says its pages are verified' }]);
    return found;
  }

  async preview(slug: string, file: BookContentsFile): Promise<ContentsPreview> {
    const hash = this.check(slug, file);
    const found = await this.bookFor(slug, file);
    return this.previewOf(slug, hash, file, found.stored, found.notes);
  }

  async import(slug: string, body: ContentsImportBody, actor: Actor, now = new Date()): Promise<ContentsImportResult> {
    const { file } = body;
    const hash = this.check(slug, file);
    if (hash !== body.hash) throw new AppError('CONFLICT', 'This is not the file that was previewed. Preview it again.');
    await this.bookFor(slug, file);
    const done = await this.store.import(
      slug,
      (stored, notes) => {
        const plan = planImport(stored, file);
        // The stored contents already are this file: answering "nothing changed" is right whatever they were before.
        if (!nothingToImport(plan) && hashStoredContents(stored, notes) !== body.base) return null;
        const withNotes = new Set(notes.map((n) => n.chapter));
        return {
          plan,
          detail: {
            hash,
            counts: plan.counts,
            parts: plan.parts.rename,
            sections: plan.sections.rename,
            // Before and after of every changed chapter that notes hang off; the rest is in the counts and the file.
            chapters: plan.chapters.change.filter((c) => withNotes.has(c.after.number)),
            kept: plan.kept,
          },
        };
      },
      actor,
      now,
    );
    if (done === 'no-book') throw new AppError('NOT_FOUND', `No book "${slug}". PUT it first.`);
    if (done === 'stale') throw new AppError('CONFLICT', 'The book’s stored contents or its notes changed since this preview. Preview the file again.');
    return { book: slug, hash, changed: done.changed, counts: done.counts };
  }

  async stored(slug: string): Promise<StoredBookContents> {
    const [found, imported] = await Promise.all([this.store.read(slug), this.store.lastImport(slug)]);
    if (!found) throw new AppError('NOT_FOUND', `No book "${slug}".`);
    const { stored, notes } = found;
    const count = <K>(keys: Array<K | null>): Map<K, number> => keys.reduce((m, k) => (k === null ? m : m.set(k, (m.get(k) ?? 0) + 1)), new Map<K, number>());
    const inPart = count(stored.chapters.map((c) => c.partNumber));
    const inSection = count(stored.chapters.map((c) => (c.partNumber === null || c.section === null ? null : `${c.partNumber}.${c.section}`)));
    const live = count(notes.map((n) => (n.kind === 'live' ? n.chapter : null)));
    const drafts = count(notes.map((n) => (n.kind === 'draft' ? n.chapter : null)));
    const covered = new Map<number, Array<{ slug: string; kind: 'live' | 'draft' }>>();
    for (const n of notes) for (const c of n.alsoCovers) covered.set(c, [...(covered.get(c) ?? []), { slug: n.slug, kind: n.kind }]);
    return {
      book: slug,
      imported: imported ? { hash: imported.hash, at: imported.at.toISOString() } : null,
      parts: stored.parts.map((p) => ({
        number: p.number,
        title: p.title,
        chapters: inPart.get(p.number) ?? 0,
        sections: stored.sections.filter((s) => s.part === p.number).map((s) => ({ number: s.number, title: s.title, chapters: inSection.get(`${p.number}.${s.number}`) ?? 0 })),
      })),
      chapters: stored.chapters.map((c) => ({ ...c, notes: { live: live.get(c.number) ?? 0, drafts: drafts.get(c.number) ?? 0 }, coveredBy: covered.get(c.number) ?? [] })),
    };
  }
}
