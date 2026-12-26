import type { BookMap, PublicNotes } from '@skillrx/contracts';
import { noteMinutes } from './planner';

type Subject = PublicNotes['subjects'][number];

/**
 * A subject's live notes by name (ADR-0047): its books in their order, each book's parts in theirs, a part that two books
 * both have once. Null while it has none. No book, chapter or page is named.
 */
export function subjectOf(id: string, name: string, books: readonly BookMap[]): Subject | null {
  const parts = new Map<string | null, Subject['parts'][number]['notes']>();
  for (const book of books)
    for (const c of book.chapters)
      for (const t of c.topics) {
        const note = { slug: t.slug, title: t.title, minutes: noteMinutes(t, 'resident'), names: t.aliases };
        const at = parts.get(c.part);
        if (at) at.push(note);
        else parts.set(c.part, [note]);
      }
  const count = [...parts.values()].reduce((n, p) => n + p.length, 0);
  return count ? { id, name, count, parts: [...parts].map(([title, notes]) => ({ title, notes })) } : null;
}
