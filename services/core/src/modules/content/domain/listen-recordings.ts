import type { ListenScript } from './listen-script';

/**
 * What Listen records for a note's script, in one voice (R1-25 P2a; server plan §1.8, v2 H3): one file per distinct
 * section variant, per question and for the phrases, each keyed by the sha256 of what it says and the voice that says
 * it. Same key, same file: reused across versions, variants and notes, so a republish re-records only the sections whose
 * spoken words changed, by construction. Pure; the hash function is given.
 */

export type RecordingKind = 'section' | 'question' | 'phrases';

/** What a voice is given for one file: its sentences (or a small file's named segments) in order. */
export interface RecordingInput {
  sentences: Array<{ id: string; spoken: string }>;
}

export interface PlannedRecording {
  key: string;
  kind: RecordingKind;
  input: RecordingInput;
  /** Characters given to the voice: the budget's estimate. */
  inputChars: number;
}

/** A note's script as stored: the script and the segments the note serves (for the doctor's depth). */
export type StoredListenScript = ListenScript & { served: string[] };

/** The recording key: sha256 of the file's kind, its content hash (section, question or phrases hash) and the voice key. */
export const recordingKey = (hash: (s: string) => string, kind: RecordingKind, contentHash: string, voiceKey: string): string =>
  hash(JSON.stringify(['listen-recording', kind, contentHash, voiceKey]));

const UTF8 = new TextEncoder();
const chars = (input: RecordingInput) => input.sentences.reduce((n, s) => n + s.spoken.length, 0);

/** A section variant's recorded items (sentences and our lines) as the voice's input; checks and media are not recorded. */
export const sectionInput = (items: ListenScript['sections'][number]['variants'][number]['items']): RecordingInput => ({
  sentences: items.flatMap((i) => (i.kind === 'sentence' || i.kind === 'line' ? [{ id: i.id, spoken: i.spoken }] : [])),
});

/**
 * Every file a voice records for the script, each once, in the order a note becomes listenable front to back: the
 * phrases, then each section's variants in note order, then the questions. A variant with nothing to say needs no file.
 */
export function plannedRecordings(script: ListenScript, voiceKey: string, hash: (s: string) => string): PlannedRecording[] {
  const out = new Map<string, PlannedRecording>();
  const add = (kind: RecordingKind, contentHash: string, input: RecordingInput) => {
    if (!input.sentences.length) return;
    const key = recordingKey(hash, kind, contentHash, voiceKey);
    if (!out.has(key)) out.set(key, { key, kind, input, inputChars: chars(input) });
  };
  add('phrases', script.phrases.hash, { sentences: script.phrases.segments.map((s) => ({ id: s.name, spoken: s.spoken })) });
  for (const s of script.sections) for (const v of s.variants) add('section', v.hash, sectionInput(v.items));
  for (const q of script.questions) add('question', q.hash, { sentences: q.segments.map((s) => ({ id: s.name, spoken: s.spoken })) });
  return [...out.values()];
}

/**
 * Splits a file's sentences into the voice's calls, at sentence boundaries only, each at most `chars` characters and
 * `bytes` bytes of the call's input. A sentence's bytes are `bytesOf(spoken)`: by default its UTF-8 bytes and a
 * separator; a voice whose request wraps each sentence (Google's SSML: escaping and a mark) measures its own. A single
 * sentence over a limit goes alone (the voice may refuse it: VOICE_TEXT_REFUSED).
 */
export function chunkSentences<T extends { spoken: string }>(
  sentences: readonly T[],
  max: { chars: number; bytes: number },
  bytesOf: (spoken: string) => number = (spoken) => UTF8.encode(spoken).length + 1,
): T[][] {
  const out: T[][] = [];
  let cur: T[] = [];
  let c = 0;
  let b = 0;
  for (const s of sentences) {
    const sc = s.spoken.length + 1;
    const sb = bytesOf(s.spoken);
    if (cur.length && (c + sc > max.chars || b + sb > max.bytes)) {
      out.push(cur);
      cur = [];
      c = b = 0;
    }
    cur.push(s);
    c += sc;
    b += sb;
  }
  if (cur.length) out.push(cur);
  return out;
}
