import { foldForFind, type TopicDocument } from '@skillrx/contracts';
import type { Issue } from '../../../platform/errors';
import type { DraftWrite, Placement } from '../domain/lifecycle';
import type { Catalogue } from '../repository/catalogue';
import { hashDocument } from './hash';

export type Resolved = { ok: true; placement: Placement; draft: DraftWrite } | { ok: false; issues: Issue[] };

/**
 * Finds where a document goes (its book and chapter must exist: PUT them first) and builds the draft to write, with
 * provenance captured now: the book (title, edition, short label) and chapter title as they are at import, the pages,
 * the drafting model. Two rules only content can check, since it knows the chapter: the pages sit inside the
 * chapter's, and no other name of the note (`topic.aliases`) is the chapter's printed name again.
 */
export async function resolveDocument(catalogue: Catalogue, doc: TopicDocument): Promise<Resolved> {
  const found = await catalogue.chapter(doc.topic.book, doc.topic.chapter);
  if (!found) {
    const book = await catalogue.book(doc.topic.book);
    return book
      ? { ok: false, issues: [{ path: 'topic.chapter', message: `book "${doc.topic.book}" has no chapter ${doc.topic.chapter}; PUT it first` }] }
      : { ok: false, issues: [{ path: 'topic.book', message: `no book "${doc.topic.book}"; PUT it first` }] };
  }
  const { book, chapter } = found;
  const p = doc.source.pages;
  if (p.from < chapter.pageFrom || (chapter.pageTo !== null && (p.to ?? p.from) > chapter.pageTo))
    return { ok: false, issues: [{ path: 'source.pages', message: `pages ${p.from}–${p.to ?? p.from} are outside chapter ${chapter.number} (pages ${chapter.pageFrom}–${chapter.pageTo ?? '…'})` }] };
  // Find reads the printed chapter name already and lists the note under it ("In Ch 130 · Infectious Arthritis").
  // The same words as another name would turn that line into "Also called …", which is not what the book says.
  const printed = foldForFind(chapter.title);
  const again = (doc.topic.aliases ?? []).flatMap((alias, n) => (foldForFind(alias) === printed ? [{ path: `topic.aliases.${n}`, message: `"${alias}" is the printed name of chapter ${chapter.number}; Find reads it already, so leave it out` }] : []));
  if (again.length) return { ok: false, issues: again };
  return {
    ok: true,
    placement: { chapterId: chapter.id, sortOrder: doc.topic.order },
    draft: {
      document: doc,
      contentHash: hashDocument(doc),
      provenance: {
        bookSlug: book.slug,
        bookTitle: book.title,
        edition: book.edition,
        bookShortLabel: book.shortLabel,
        chapterNumber: chapter.number,
        chapterTitle: chapter.title,
        pageFrom: p.from,
        pageTo: p.to ?? null,
        draftingModel: doc.drafting.model,
        draftedAt: new Date(doc.drafting.draftedAt),
        reviewModel: doc.drafting.reviewModel ?? null,
      },
    },
  };
}
