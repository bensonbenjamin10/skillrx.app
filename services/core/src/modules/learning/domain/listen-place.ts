/**
 * Listen places (R1-25 P5; server plan §6 and v2 L6), pure. A place is a section and a sentence of the live note's
 * Listen script at the doctor's depth; the meter and reach see it as the sentence's block.
 */

export interface StoredListenPlace {
  topicVersion: number;
  sectionId: string;
  sentenceId: string;
  voice: 'standard' | 'teacher';
  at: Date;
  finishedAt: Date | null;
}

/** The part of a note's Listen script outline a place needs (content's `ListenOutline`, by shape). */
export interface ListenOutline {
  version: number;
  sections: Array<{ id: string; title: string; said: Array<{ id: string; block: string }> }>;
  checks: string[];
}
type Said = ListenOutline['sections'][number]['said'][number];

/** The sentence (or our line) `sentenceId` of section `sectionId` in the outline, or null when either is not there. */
export function sentenceAt(outline: ListenOutline, sectionId: string, sentenceId: string): Said | null {
  return outline.sections.find((s) => s.id === sectionId)?.said.find((x) => x.id === sentenceId) ?? null;
}

/** The last thing the doctor hears in the note at their depth (null for a script with nothing said). */
export function lastSaid(outline: ListenOutline): Said | null {
  for (let i = outline.sections.length - 1; i >= 0; i--) {
    const said = outline.sections[i]!.said;
    if (said.length) return said[said.length - 1]!;
  }
  return null;
}

/**
 * Whether a save marked `finished` is the end (v2 L6): its sentence is the last the doctor hears, and the server's reach
 * (after this save) got to that sentence's block. Anything else is saved as a place, not as an end.
 */
export function endAccepted(outline: ListenOutline, sentenceId: string, blockIds: readonly string[], reachIndex: number): boolean {
  const last = lastSaid(outline);
  if (!last || last.id !== sentenceId) return false;
  const at = blockIds.indexOf(last.block);
  return at >= 0 && reachIndex >= at;
}

/**
 * "Resume listening from <section>" for a stored place: null when there is none, its section left the note, or it is
 * finished and still on the last sentence (nothing is left to hear). A finished place elsewhere (the doctor replayed a
 * section after the end, which keeps the end: `finishedAt` stays) resumes there. A sentence a later version removed
 * falls back to the section's first.
 */
export function resumeOf(
  outline: ListenOutline,
  place: StoredListenPlace | null,
): { sectionId: string; sectionTitle: string; sentenceId: string | null; voice: StoredListenPlace['voice']; at: string } | null {
  if (!place || (place.finishedAt && lastSaid(outline)?.id === place.sentenceId)) return null;
  const section = outline.sections.find((s) => s.id === place.sectionId);
  if (!section) return null;
  const sentenceId = section.said.some((x) => x.id === place.sentenceId) ? place.sentenceId : (section.said[0]?.id ?? null);
  return { sectionId: section.id, sectionTitle: section.title, sentenceId, voice: place.voice, at: place.at.toISOString() };
}
