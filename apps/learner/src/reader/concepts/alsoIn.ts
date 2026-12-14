import type { Backlinks, ConceptPlaces } from '@skillrx/contracts';

/** "Also in 4 other notes" shows this many chips at most; past it, two and "+N", which shows the rest (plan v2, C3). */
export const CHIPS_SHOWN = 3;

const clean = (section: string): string => section.replace(/^\d+\s*·\s*/, '');

export interface AlsoChip {
  key: string;
  label: string;
  /** The place it opens: in this note (`topic` null) or another. */
  place: { topic: string | null; block: string };
}
export interface AlsoGroup {
  label: string;
  chips: AlsoChip[];
  /** "+2": how many more there are; tapping it shows them. 0 when all are shown. */
  more: number;
}

/**
 * The peek's "Also in" (board LinkStates "In other notes too", plan v2 C3): the other sections of this note that link
 * the concept (never the one she opened it from: `sectionOf` maps a block to its section's index) and the other notes,
 * one chip each. Groups with nothing are left out.
 */
export function alsoGroups(p: ConceptPlaces, openedIn: string | null, sectionOf: (block: string) => number, all = false): AlsoGroup[] {
  const mine = openedIn === null ? null : sectionOf(openedIn);
  const here = p.inThisNote.filter((s) => s.section !== null && (mine === null || sectionOf(s.block) !== mine));
  const groups: AlsoGroup[] = [];
  if (here.length) groups.push({ label: 'Also in this note', chips: here.map((s) => ({ key: `here:${s.block}`, label: clean(s.section!), place: { topic: null, block: s.block } })), more: 0 });
  const total = Math.max(p.otherNotesTotal, p.otherNotes.length);
  if (p.otherNotes.length) {
    const fit = all || p.otherNotes.length <= CHIPS_SHOWN ? p.otherNotes.length : CHIPS_SHOWN - 1;
    const chips = p.otherNotes.slice(0, fit).map((n) => ({ key: `note:${n.topic}`, label: n.title, place: { topic: n.topic, block: n.block } }));
    groups.push({ label: total === 1 ? 'Also in 1 other note' : `Also in ${total} other notes`, chips, more: p.otherNotes.length - fit });
  }
  return groups;
}

/** "In Fever of unknown origin and Community-acquired pneumonia": the notes named, three at most. */
function namesOf(titles: readonly string[], total: number): string {
  const shown = titles.slice(0, 3);
  const rest = total - shown.length;
  if (rest > 0) return `${shown.join(', ')} and ${rest === 1 ? '1 more note' : `${rest} more notes`}`;
  return shown.length <= 1 ? (shown[0] ?? '') : `${shown.slice(0, -1).join(', ')} and ${shown[shown.length - 1]}`;
}

/** The end of the note's heading and its line (board LinkBackPhone). Null when nothing links here. */
export function backHead(b: Backlinks): { title: string; sub: string } | null {
  const total = Math.max(b.total, b.places.length);
  if (!total) return null;
  const titles = [...new Set(b.places.map((p) => p.title))];
  const notes = titles.length;
  return {
    title: total === 1 ? 'This note comes up in 1 other place' : `This note comes up in ${total} other places`,
    sub: `In ${namesOf(titles, notes)}. ${total === 1 ? 'It opens' : 'Each opens'} at its section, with a way back here.`,
  };
}

/** A row's head: "Fever of unknown origin › The four causes". */
export const backRowHead = (p: { title: string; section: string | null }): string => (p.section ? `${p.title} › ${clean(p.section)}` : p.title);
/** A row's words, as the note has them, in quotes. */
export const backRowLine = (line: string): string => `“${line.trim()}”`;
