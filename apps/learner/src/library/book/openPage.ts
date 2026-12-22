import { sectionMinutes, sectionsRead, type Block, type LibraryNoteRow } from '@skillrx/contracts';
import { sectionsOf } from '../../reader/model';
import { sectionBlocks } from '../saved/sectionBlocks';

/** The open note's pane on the web, so each row can say which region it controls. */
export const OPEN_PAGE_ID = 'library-open-note';

/** One of the open note's sections: `minutes` is what is left in it, null while the note itself is loading. */
export interface OpenSection {
  /** The block it starts at, to open the note there; null until the note is in. */
  blockId: string | null;
  title: string;
  minutes: number | null;
  read: boolean;
}

export interface OpenNote {
  sections: OpenSection[];
  /** The section she goes on in (0 for a note not begun, or read). */
  at: number;
}

/**
 * The open note's sections (board LibrarySide): read ones ticked, the one she goes on in bold with what is left of it,
 * the rest with their minutes, which add up to the row's own. `blocks` are the ones her depth shows and `place` the
 * block she stopped at. Before the note is in, or at the daily limit, the
 * row's own section names stand, with where she stopped.
 */
export function openNote(note: Pick<LibraryNoteRow, 'state' | 'minutes' | 'minutesLeft' | 'sections' | 'stoppedAt'>, blocks: readonly Block[] | null, place: string | null): OpenNote {
  const done = note.state === 'read';
  if (!blocks) {
    const stopped = done ? 0 : Math.max(0, note.sections.indexOf(note.stoppedAt ?? ''));
    return { sections: note.sections.map((title, i) => ({ blockId: null, title, minutes: null, read: done || i < stopped })), at: stopped };
  }
  const secs = sectionsOf(blocks);
  const total = sectionMinutes(secs, blocks.length, note.minutes);
  const index = note.minutesLeft !== null && place !== null ? blocks.findIndex((b) => b.id === place) : -1;
  const read = index < 0 ? secs.map(() => 0) : sectionsRead(secs, index, blocks.length);
  const at = read.findIndex((r) => r < 1);
  return {
    sections: secs.map((s, i) => ({ blockId: s.blockId, title: s.title, minutes: Math.max(1, Math.round(total[i]! * (1 - read[i]!))), read: done || read[i] === 1 })),
    at: at < 0 ? Math.max(0, secs.length - 1) : at,
  };
}

/** How much of a section the open page shows: about a screen, a taste of the note and not a way to read it here. */
const OPENING = 6;

/** The first blocks of the section she goes on in, or of the note's opening when its first section starts lower down. */
export function openingOf(blocks: readonly Block[], from: string | null): Block[] {
  const kept = sectionBlocks(blocks, from ?? '');
  return kept.slice(0, OPENING);
}
