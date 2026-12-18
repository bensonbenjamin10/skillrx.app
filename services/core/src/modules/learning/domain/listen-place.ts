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
 * "Resume listening from <section>" for a stored place: null when there is none, or it is finished and there is nothing
 * left to hear: still on the last sentence, or finished in an older version than the outline's (she listened that note
 * to its end; a republish does not ask her to start it again). A finished place elsewhere in the same version (the
 * doctor replayed a section after the end, which keeps the end: `finishedAt` stays) resumes there. A sentence a later
 * version removed falls back to its section's first. A section a later version removed (R1-25 P7): the sentence in the
 * section it now sits in, if it is still said; else the note's start (its first section with something said).
 */
export function resumeOf(
  outline: ListenOutline,
  place: StoredListenPlace | null,
): { sectionId: string; sectionTitle: string; sentenceId: string | null; voice: StoredListenPlace['voice']; at: string } | null {
  if (!place) return null;
  if (place.finishedAt && (place.topicVersion !== outline.version || lastSaid(outline)?.id === place.sentenceId)) return null;
  const section =
    outline.sections.find((s) => s.id === place.sectionId) ??
    outline.sections.find((s) => s.said.some((x) => x.id === place.sentenceId)) ??
    outline.sections.find((s) => s.said.length > 0);
  if (!section) return null;
  const sentenceId = section.said.some((x) => x.id === place.sentenceId) ? place.sentenceId : (section.said[0]?.id ?? null);
  return { sectionId: section.id, sectionTitle: section.title, sentenceId, voice: place.voice, at: place.at.toISOString() };
}

/**
 * How far back Today looks for a note listened part way that is not today's topic (server plan v2 L7): 7 × 24 hours by
 * the server's clock, rolling by the hour, not seven of the doctor's 4 am reading days (PR 199 review L6; on purpose).
 */
export const TODAY_LISTEN_DAYS = 7;
/** At most this many notes' scripts are read for one Today (PR 195 review L8: each read is the whole script). */
export const TODAY_LISTEN_TRIES = 3;

/**
 * The notes Today may offer "Resume listening from <section>" for, best first (server plan v2 L7, R1-25 P7): today's
 * topic's listen place, whatever its age; then the doctor's other listen places of the last `TODAY_LISTEN_DAYS` days,
 * unfinished before finished by listening, each latest first. A place in a note the doctor finished (Finish topic)
 * after it was saved is left out: she has moved on by reading. A place finished by listening is kept here (after the
 * unfinished ones); `resumeOf` decides whether anything is left to hear. At most
 * `TODAY_LISTEN_TRIES` notes; the caller takes the first whose live script still resumes.
 */
export function todayListenOrder(
  places: ReadonlyArray<{ topicSlug: string; place: StoredListenPlace }>,
  todaySlug: string | null,
  finished: ReadonlyArray<{ topicSlug: string; completedAt: Date }>,
  now: Date,
): string[] {
  const done = new Map(finished.map((f) => [f.topicSlug, f.completedAt.getTime()] as const));
  const open = places.filter((p) => {
    const finishedAt = done.get(p.topicSlug);
    return finishedAt === undefined || finishedAt < p.place.at.getTime();
  });
  const since = now.getTime() - TODAY_LISTEN_DAYS * 86_400_000;
  const todays = open.filter((p) => p.topicSlug === todaySlug);
  const recent = open
    .filter((p) => p.topicSlug !== todaySlug && p.place.at.getTime() >= since)
    // Unfinished places first (PR 199 review L1): a place finished by listening resumes only after a replay, so it
    // must not use up a try before an unfinished one.
    .sort((a, b) => Number(a.place.finishedAt !== null) - Number(b.place.finishedAt !== null) || b.place.at.getTime() - a.place.at.getTime() || a.topicSlug.localeCompare(b.topicSlug));
  return [...todays, ...recent].slice(0, TODAY_LISTEN_TRIES).map((p) => p.topicSlug);
}
