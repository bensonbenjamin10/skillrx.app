import { router } from 'expo-router';
import type { Gate } from '../limit/LimitContext';
import type { ShelfBook } from '../shelf';
import type { Finding } from '../useFinding';
import { findBlocks, type FindRow } from './findView';
import { rowWay } from './noteWays';
import { bookParam } from './params';
import type { useFind } from './useFind';

/** Where what Find lists opens: the one place a row, Enter and the chapter card share. */
export type OpenPart = (n: number, section?: number) => void;

export const openNote = (slug: string, at?: string) => router.push({ pathname: '/topic/[slug]', params: at ? { slug, at } : { slug } });
/** A part (at a section of it) on its own page. `book`: in a subject with several, the book it is a part of. */
export const partOpener = (book: string | null): OpenPart => (n, section) => router.push({ pathname: '/library/part/[number]', params: { number: String(n), ...(section ? { at: String(section) } : null), ...bookParam(book) } });
/** "Open Sections" from Find: the part, with its Sections open. */
export const openSections = (book: string | null, n: number) => router.push({ pathname: '/library/part/[number]', params: { number: String(n), sections: '1', ...bookParam(book) } });

/** In a part, its own sections jump inside it, and its own Sections open where it is. */
export interface InPart {
  number: number;
  onSection: (n: number) => void;
  onSections: () => void;
  onTop: () => void;
}

export interface Ways {
  onChapter: (n: number) => void;
  /** At the daily limit a note opens the limit sheet instead. */
  gate: Gate;
  onPart: OpenPart;
  here?: InPart;
  /** Beside the open note: a note found shows there instead of opening. */
  onPeek?: (slug: string, part: number) => void;
}

/** A row, opened as a tap opens it (`rowWay`); a note only ever through `gate`. */
export function openRow(row: FindRow, { onChapter, gate, onPart, here, onPeek }: Ways): void {
  const way = rowWay(row, here?.number ?? null, !!onPeek);
  if (way.to === 'section-here') here?.onSection(way.number);
  // On two columns a note found previews beside the results, and Find stays (design pass M3, board LibFindWeb).
  else if (way.to === 'peek') onPeek?.(way.slug, way.part);
  else if (way.to === 'note') gate(way.slug, () => openNote(way.slug));
  else if (way.to === 'chapter') onChapter(way.number);
  else if (way.to === 'top') here?.onTop();
  else onPart(way.number, way.section);
}

/**
 * What Enter (or Search on the keyboard) opens: the first result, as a tap would (rule 11, LibFindMore). With nothing in
 * the open book, the first in the subject's other books (`books`, in their order).
 */
export function submitFind(finding: Finding, find: ReturnType<typeof useFind>, ways: Omit<Ways, 'onChapter'>, books: ShelfBook[] = []): void {
  if (!find.contents || !find.found) return;
  const first = findBlocks(find.contents, find.found, finding.query, find.stateOf, new Set(), ways.here?.number ?? null).find((b) => b.kind === 'row');
  if (first?.kind === 'row') return openRow(first.row, { ...ways, onChapter: finding.setChapter });
  for (const b of books) {
    const open = finding.others.current.get(b.slug);
    if (open) return open();
  }
}
