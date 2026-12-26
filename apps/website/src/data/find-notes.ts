import type { PublicNotes } from '@skillrx/contracts';

type Note = PublicNotes['subjects'][number]['parts'][number]['notes'][number];
export interface FoundPart {
  key: string;
  subject: string;
  title: string;
  notes: Note[];
}

/** Small letters and one kind of apostrophe, letter for letter: a phone types the curly one. */
const even = (s: string) => s.toLowerCase().replace(/[‘’]/g, "'");
const wordsOf = (q: string) => even(q.trim()).split(/\s+/).filter(Boolean);

/** The notes whose title or other names hold every word asked for, under their part of the subject, in the textbook's order. */
export function findNotes(all: PublicNotes, q: string, subject: string | null): FoundPart[] {
  const words = wordsOf(q);
  const has = (n: Note) => {
    const said = even([n.title, ...n.names].join(' '));
    return words.every((w) => said.includes(w));
  };
  return all.subjects
    .filter((s) => !subject || s.id === subject)
    .flatMap((s) =>
      s.parts.flatMap((p, i) => {
        const notes = words.length ? p.notes.filter(has) : p.notes;
        return notes.length ? [{ key: `${s.id} ${i}`, subject: s.name, title: p.title ?? s.name, notes }] : [];
      }),
    );
}

/** A title cut at what was typed, to mark it. */
export function cutAt(title: string, q: string): [before: string, found: string, after: string] {
  const asked = q.trim();
  const i = asked ? even(title).indexOf(even(asked)) : -1;
  return i < 0 ? [title, '', ''] : [title.slice(0, i), title.slice(i, i + asked.length), title.slice(i + asked.length)];
}
