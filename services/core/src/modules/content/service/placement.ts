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
 * chapter's, and no other name of the note (`topic.aliases`) is the chapter's printed name again. And for the other
 * chapters it covers (`topic.alsoCovers`): each is in the book, and no other note's live version or draft covers it.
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
  // While the book's pages are placeholders no block may name one: the reader would print it beside the block.
  const paged = book.pagesVerified ? [] : doc.blocks.flatMap((b, n) => (b.page ? [{ path: `blocks.${n}.page`, message: `the pages of "${book.slug}" are not verified, so a block names none` }] : []));
  if (paged.length) return { ok: false, issues: paged };
  // Find reads the printed chapter name already and lists the note under it ("In Ch 130 · Infectious Arthritis").
  // The same words as another name would turn that line into "Also called …", which is not what the book says.
  const printed = foldForFind(chapter.title);
  const again = (doc.topic.aliases ?? []).flatMap((alias, n) => (foldForFind(alias) === printed ? [{ path: `topic.aliases.${n}`, message: `"${alias}" is the printed name of chapter ${chapter.number}; Find reads it already, so leave it out` }] : []));
  if (again.length) return { ok: false, issues: again };
  const covered = await coverIssues(catalogue, doc);
  if (covered.length) return { ok: false, issues: covered };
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

/** Each chapter a note also covers is in its book, and no other note covers it already (one chapter, one covering note). */
async function coverIssues(catalogue: Catalogue, doc: TopicDocument): Promise<Issue[]> {
  const want = doc.topic.alsoCovers ?? [];
  if (!want.length) return [];
  const c = await catalogue.coverage(doc.topic.book);
  if (!c) return [];
  const exists = new Set(c.chapters);
  const by = new Map<number, string>();
  for (const o of c.covers) if (o.slug !== doc.topic.slug) for (const n of o.alsoCovers) if (!by.has(n)) by.set(n, o.slug);
  return want.flatMap((n, i): Issue[] => {
    const path = `topic.alsoCovers.${i}`;
    if (!exists.has(n)) return [{ path, message: `book "${doc.topic.book}" has no chapter ${n}` }];
    const other = by.get(n);
    return other ? [{ path, message: `chapter ${n} is covered by "${other}" already; a chapter is covered by one note` }] : [];
  });
}
