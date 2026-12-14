import type { ListenManifest, ListenVoice } from '@skillrx/contracts';
import type { Cursor, Track } from './plan';

/**
 * Resume and the listen place (R1-162; R1-25 P5, server plan §6): where Listen picks up from the place the server keeps
 * (`TopicLearningState.listening`), and what the app sends back (`PUT …/listen-place`). Pure.
 */

/** Where a stored place starts: its sentence, else its section's first sentence; null when its section is not playable here. */
export function resumeAt(tracks: readonly Track[], sectionId: string, sentenceId: string | null): Cursor | null {
  const track = tracks.findIndex((t) => t.id === sectionId);
  const t = tracks[track];
  if (!t) return null;
  const s = (sentenceId ? t.sentences.find((x) => x.id === sentenceId) : undefined) ?? t.sentences[0];
  return { track, ms: s?.start ?? 0 };
}

/** The place to save: the section and sentence the line is on, and the voice. */
export interface PlaceNow {
  sectionId: string;
  sentenceId: string;
  voice: ListenVoice;
}

/**
 * Whether a move of the line should be saved now (server plan §6: on pause, stop, every section end, app background and
 * about every 30 s). `prev` is the place last sent; `sinceMs` how long ago it went.
 */
export function placeDue(prev: PlaceNow | null, next: PlaceNow, sinceMs: number, everyMs = 30_000): boolean {
  if (!prev) return true;
  if (prev.sectionId !== next.sectionId) return true;
  return prev.sentenceId !== next.sentenceId && sinceMs >= everyMs;
}

/** The note's last sentence in this voice is its last section's last one: `finished` is sent with it (the server checks). */
export function isNoteEnd(m: ListenManifest | null, voice: ListenVoice | null, place: PlaceNow): boolean {
  if (!m || !voice) return false;
  const last = m.sections[m.sections.length - 1];
  if (!last || last.id !== place.sectionId) return false;
  const said = last.sentences.filter((s) => s.at[voice]);
  return said[said.length - 1]?.id === place.sentenceId;
}

/**
 * Where the note opens for Today's "Resume listening" (UX U1): the stored sentence's block (a sentence id begins with
 * its block's), else its section's heading; with no place, or one not in this note, its first block (the voice starts
 * at the top, review M2). The first frame is then what she is about to hear, never her reading place gliding back.
 */
export function listenOpenAt(place: { sectionId: string; sentenceId: string | null } | null, ids: readonly string[]): string | null {
  const block = place?.sentenceId?.split(/[#@:]/)[0];
  if (block && ids.includes(block)) return block;
  if (place?.sectionId && ids.includes(place.sectionId)) return place.sectionId;
  return ids[0] ?? null;
}
