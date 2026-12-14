import type { ListenManifest, ListenVoice } from '@skillrx/contracts';

/**
 * Listen's plan of a note (R1-161; server plan v2 §3.3, H3): the sections that can be played in one voice, in order,
 * each with its file, its length and the time of every sentence in it. Pure: the player, the reading line and the bar
 * all read from it, so skipping, the line and the time left are one rule each, tested here.
 */

/** A sentence's place in the note: the `RxAnchor` shape (a range only on a verbatim sentence). */
export interface LinePlace {
  block: string;
  part?: string;
  cell?: number;
  range?: [number, number];
}

export interface TimedSentence extends LinePlace {
  id: string;
  /** Milliseconds from the start of its section's file. */
  start: number;
  end: number;
}

export interface Track {
  /** The section's id: its level-1 heading's block id, '' for the note's opening. */
  id: string;
  title: string;
  /** The file's path on the API (`/media/listen/<key>.mp3`), without the pass. */
  path: string;
  duration: number;
  sentences: TimedSentence[];
  /** Where a quick check is asked (ms in this file): the app pauses there and shows the check (spoken checks are P5). */
  checks: { at: number; block: string }[];
}

/** Where the player is: which track, and how far into it (ms). */
export interface Cursor {
  track: number;
  ms: number;
}

export type VoicePick = { voice: ListenVoice } | { voice: null; why: 'recording' | 'unavailable' };

const playable = (state: string): boolean => state === 'ready' || state === 'partial';

/**
 * The voice to play: the note's default ("Reading in your teacher's voice" when it is ready), else the other one that
 * has something recorded. None: `recording` when a voice is bound but nothing is playable yet ("Not recorded for this
 * note yet"), `unavailable` when no voice is bound on this server.
 */
export function pickVoice(m: ListenManifest): VoicePick {
  const state = (v: ListenVoice) => m.voices.find((x) => x.voice === v)?.state;
  const order: ListenVoice[] = m.default === 'teacher' ? ['teacher', 'standard'] : ['standard', 'teacher'];
  for (const v of order) if (playable(state(v) ?? '')) return { voice: v };
  const bound = m.voices.some((x) => x.state !== 'unavailable' && x.state !== 'none');
  return { voice: null, why: bound ? 'recording' : 'unavailable' };
}

/** The sections recorded in `voice`, in the note's order. A section not recorded yet is passed over (H3). */
export function tracksOf(m: ListenManifest, voice: ListenVoice): Track[] {
  const out: Track[] = [];
  for (const s of m.sections) {
    const file = s.audio[voice];
    const duration = s.durationMs[voice];
    if (!s.ready[voice] || !file || duration === undefined) continue;
    const sentences: TimedSentence[] = [];
    for (const x of s.sentences) {
      const at = x.at[voice];
      if (!at) continue;
      sentences.push({ id: x.id, block: x.block, ...(x.part ? { part: x.part } : {}), ...(x.cell === undefined ? {} : { cell: x.cell }), ...(x.range ? { range: [x.range[0], x.range[1]] } : {}), start: at[0], end: at[1] });
    }
    sentences.sort((a, b) => a.start - b.start);
    const checks = s.cues.flatMap((c) => (c.kind === 'check' && c.at[voice] !== undefined ? [{ at: c.at[voice]!, block: c.block }] : [])).sort((a, b) => a.at - b.at);
    out.push({ id: s.id, title: s.title, path: file.path, duration, sentences, checks });
  }
  return out;
}

/**
 * The track to start from: the section the doctor has in view (the door, E: "Listen starts from the section in
 * view"). `ids` is the note's blocks in order at the doctor's depth; a section starts at its heading's block (the
 * opening at the first block). The last track starting at or before `inView`; past every track's start, the first.
 */
export function startTrack(tracks: readonly Track[], ids: readonly string[], inView: string | null): number {
  if (tracks.length === 0) return -1;
  const at = inView ? ids.indexOf(inView) : 0;
  let pick = 0;
  tracks.forEach((t, i) => {
    const from = t.id === '' ? 0 : ids.indexOf(t.id);
    if (from >= 0 && from <= Math.max(0, at)) pick = i;
  });
  return pick;
}

/** The sentence being said at `ms`: the last one started by then (a pause between two keeps the one just said). */
export function sentenceAt(sentences: readonly TimedSentence[], ms: number): TimedSentence | null {
  let lo = 0;
  let hi = sentences.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (sentences[mid]!.start <= ms) {
      found = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return found < 0 ? (sentences[0] ?? null) : sentences[found]!;
}

/**
 * `delta` ms from the cursor, across section ends (−15 s at a section's first seconds goes back into the one before;
 * +15 s near its end goes on into the next). Clamped to the note's start; past the last track's end it is that end.
 */
export function skip(tracks: readonly Track[], c: Cursor, delta: number): Cursor {
  let track = c.track;
  let ms = c.ms + delta;
  while (ms < 0 && track > 0) {
    track -= 1;
    ms += tracks[track]!.duration;
  }
  if (ms < 0) return { track, ms: 0 };
  while (track < tracks.length - 1 && ms >= tracks[track]!.duration) {
    ms -= tracks[track]!.duration;
    track += 1;
  }
  const last = tracks[track];
  return { track, ms: last ? Math.min(ms, last.duration) : 0 };
}

/** Milliseconds of recording left from the cursor to the note's end (at 1×). */
export function leftMs(tracks: readonly Track[], c: Cursor): number {
  let left = Math.max(0, (tracks[c.track]?.duration ?? 0) - c.ms);
  for (let i = c.track + 1; i < tracks.length; i++) left += tracks[i]!.duration;
  return left;
}

/** How far through the note's recording (0–1), for the bar's line. */
export function doneShare(tracks: readonly Track[], c: Cursor): number {
  const total = tracks.reduce((n, t) => n + t.duration, 0);
  return total > 0 ? Math.min(1, Math.max(0, (total - leftMs(tracks, c)) / total)) : 0;
}

/** "6 min left" at the chosen speed: whole minutes, rounded up, never under 1 while anything is left. */
export function leftLabel(ms: number, rate: number): string {
  const min = Math.ceil(ms / Math.max(0.25, rate) / 60_000);
  return `${Math.max(ms > 0 ? 1 : 0, min)} min left`;
}

/** The first check passed between two times of one track (`from` exclusive, `to` inclusive): where the player stops. */
export function checkCrossed(t: Track, from: number, to: number): { at: number; block: string } | null {
  if (to <= from) return null;
  return t.checks.find((k) => k.at > from && k.at <= to) ?? null;
}

/** The speeds the menu offers (board ListenStates2, "Voice and speed"). */
export const SPEEDS = [0.75, 1, 1.25, 1.5, 2] as const;
export const speedLabel = (r: number): string => `${r}×`;

/** ±15 s on the bar and on ← → (web). */
export const SKIP_MS = 15_000;
