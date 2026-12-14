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
  /** A case's reveal: it shares its step's part with the step's prompt, so only the reveal's own text takes it. */
  reveal?: true;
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
  /** Where the voice holds for the doctor (ms in this file), in order: see {@link Hold}. */
  holds: Hold[];
}

/**
 * Where the voice waits for the doctor's turn (contracts `RevealMark`, PR 194 review H2). `check`: a quick check is
 * asked here; the player pauses and shows it (spoken checks are P5). `reveal`: a case's "what happened next" starts
 * here; it is never said before the doctor's turn: its question answered (`question`), or play pressed to go on. No
 * time update and no ±15 s crosses an open reveal. `end`: where the held sentence ends (a check's is its `at`).
 */
export interface Hold {
  kind: 'check' | 'reveal';
  at: number;
  end: number;
  block: string;
  question?: string;
}

/** One name for a hold in the note: its section and time. */
export const holdKey = (track: Track, h: Hold): string => `${track.id}@${h.at}`;

/** Where the player waits at a hold: a millisecond before it, so the line stays on the sentence before (never the reveal). */
export const holdPoint = (h: Hold): number => Math.max(0, h.at - 1);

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
    const holds: Hold[] = [];
    for (const x of s.sentences) {
      const at = x.at[voice];
      if (!at) continue;
      const reveal = x.reveals !== undefined || x.reveal === true;
      sentences.push({ id: x.id, block: x.block, ...(x.part ? { part: x.part } : {}), ...(x.cell === undefined ? {} : { cell: x.cell }), ...(x.range ? { range: [x.range[0], x.range[1]] } : {}), ...(reveal ? { reveal: true as const } : {}), start: at[0], end: at[1] });
      if (reveal) holds.push({ kind: 'reveal', at: at[0], end: at[1], block: x.block, ...(x.reveals ? { question: x.reveals } : {}) });
    }
    sentences.sort((a, b) => a.start - b.start);
    for (const c of s.cues) if (c.kind === 'check' && c.at[voice] !== undefined) holds.push({ kind: 'check', at: c.at[voice]!, end: c.at[voice]!, block: c.block, question: c.questionId });
    // A check and the reveal it guards may share a time: the check comes first.
    holds.sort((a, b) => a.at - b.at || (a.kind === b.kind ? 0 : a.kind === 'check' ? -1 : 1));
    out.push({ id: s.id, title: s.title, path: file.path, duration, sentences, holds });
  }
  return out;
}

/**
 * Where Listen starts (the door, E: "Listen starts from the section in view"; PR 194 review U2, L1): at the first
 * sentence of `inView` (the first block whose top is in the reading area) or the first one after it, in the first
 * recorded section that has one. Never before `inView`: a section the doctor scrolled past is not replayed, and a section
 * in view that is not recorded yet passes on to the next recorded one. `ids` is the note's blocks in order at the
 * doctor's depth. Null: nothing is recorded from here to the note's end.
 */
export function startAt(tracks: readonly Track[], ids: readonly string[], inView: string | null): Cursor | null {
  const from = Math.max(0, inView ? ids.indexOf(inView) : 0);
  for (let track = 0; track < tracks.length; track++) {
    const s = tracks[track]!.sentences.find((x) => ids.indexOf(x.block) >= from);
    if (s) return { track, ms: s.start };
  }
  return null;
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

/** The first hold at or after `from` in a track that is still open (`open` says which are). */
export function nextHold(t: Track, from: number, open: (h: Hold) => boolean): Hold | null {
  return t.holds.find((h) => h.at >= from && open(h)) ?? null;
}

/**
 * The first open reveal from the cursor up to `to` (inclusive both ends), across section ends: where a forward skip
 * stops, so +15 s never lands in what happened next before the doctor's turn.
 */
export function revealAhead(tracks: readonly Track[], c: Cursor, to: Cursor, open: (t: Track, h: Hold) => boolean): Cursor | null {
  for (let i = c.track; i <= to.track && i < tracks.length; i++) {
    const t = tracks[i]!;
    const lo = i === c.track ? c.ms : 0;
    const hi = i === to.track ? to.ms : t.duration;
    const h = t.holds.find((x) => x.kind === 'reveal' && x.at >= lo && holdPoint(x) <= hi && open(t, x));
    if (h) return { track: i, ms: holdPoint(h) };
  }
  return null;
}

/** An open hold the cursor has landed on or inside (a skip or a load mid-file): the player waits at its start. */
export function holdAt(t: Track, ms: number, open: (h: Hold) => boolean): Hold | null {
  return t.holds.find((h) => open(h) && holdPoint(h) <= ms && ms < Math.max(h.end, h.at + 1)) ?? null;
}

/** The speeds the menu offers (board ListenStates2, "Voice and speed"). */
export const SPEEDS = [0.75, 1, 1.25, 1.5, 2] as const;
export const speedLabel = (r: number): string => `${r}×`;

/** ±15 s on the bar and on ← → (web). */
export const SKIP_MS = 15_000;
