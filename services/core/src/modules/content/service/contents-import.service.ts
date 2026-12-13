import { Inject, Injectable } from '@nestjs/common';
import { type BookContentsFile, type ContentsImportBody, type ContentsImportResult, contentsIssues, type ContentsPreview, type StoredBookContents } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { importWarnings, nothingToImport, planImport, previewChapters, type StoredContents, type StoredNote } from '../domain/contents-import';
import { BOOK_CONTENTS, type BookContentsStore } from '../repository/contents';
import type { Actor } from '../repository/topics';
import { hashContents, hashStoredContents } from './hash';

/**
 * Admin: a book's numbered contents, imported whole from its reviewed file in two steps (R1-94). The preview says
 * what would change and writes nothing; the import writes it in one transaction, for the file and the stored state
 * the preview was made of. Notes are never touched, and nothing is deleted.
 */
@Injectable()
export class ContentsImportService {
  constructor(@Inject(BOOK_CONTENTS) private readonly store: BookContentsStore) {}

  /** A file the schema passed may still break a rule (a gap in the numbers, a page that falls back). */
  private check(slug: string, file: BookContentsFile): void {
    if (file.slug !== slug) throw new AppError('VALIDATION_FAILED', `The file is for the book "${file.slug}", not "${slug}".`, [{ path: 'slug', message: `expected "${slug}"` }]);
    const issues = contentsIssues(file);
    if (issues.length) throw new AppError('VALIDATION_FAILED', `The contents file breaks ${issues.length} rule(s): ${issues[0]!.path}: ${issues[0]!.message}`, issues.slice(0, 100));
  }

  private previewOf(slug: string, file: BookContentsFile, stored: StoredContents, notes: StoredNote[]): ContentsPreview {
    const plan = planImport(stored, file);
    return {
      book: slug,
      hash: hashContents(file),
      base: hashStoredContents(stored),
      unchanged: nothingToImport(plan),
      counts: plan.counts,
      parts: [...plan.parts.add.map((p) => ({ ...p, was: null })), ...plan.parts.rename].sort((a, b) => a.number - b.number),
      ...previewChapters(stored, file, plan, notes),
      warnings: importWarnings(file, plan, notes),
    };
  }

  async preview(slug: string, file: BookContentsFile): Promise<ContentsPreview> {
    this.check(slug, file);
    const found = await this.store.read(slug);
    if (!found) throw new AppError('NOT_FOUND', `No book "${slug}". PUT it first.`);
    return this.previewOf(slug, file, found.stored, found.notes);
  }

  async import(slug: string, body: ContentsImportBody, actor: Actor, now = new Date()): Promise<ContentsImportResult> {
    const { file } = body;
    this.check(slug, file);
    const hash = hashContents(file);
    if (hash !== body.hash) throw new AppError('CONFLICT', `This is not the file that was previewed: its hash is ${hash}. Preview it again.`);
    const done = await this.store.import(
      slug,
      (stored, notes) => {
        const plan = planImport(stored, file);
        // The stored contents already are this file: answering "nothing changed" is right whatever they were before.
        if (!nothingToImport(plan) && hashStoredContents(stored) !== body.base) return null;
        const withNotes = new Set(notes.map((n) => n.chapter));
        return {
          plan,
          detail: {
            hash,
            source: file.source,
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
    if (done === 'stale') throw new AppError('CONFLICT', 'The book’s stored contents changed since this preview. Preview the file again.');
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
    return {
      book: slug,
      imported: imported ? { hash: imported.hash, at: imported.at.toISOString() } : null,
      parts: stored.parts.map((p) => ({
        number: p.number,
        title: p.title,
        chapters: inPart.get(p.number) ?? 0,
        sections: stored.sections.filter((s) => s.part === p.number).map((s) => ({ number: s.number, title: s.title, chapters: inSection.get(`${p.number}.${s.number}`) ?? 0 })),
      })),
      chapters: stored.chapters.map((c) => ({ ...c, notes: { live: live.get(c.number) ?? 0, drafts: drafts.get(c.number) ?? 0 } })),
    };
  }
}
