import { type ListenManifest, listenFilePath } from '@skillrx/contracts';
import { type Depth, variantAt } from './listen-script';
import { recordingKey, sectionInput, type StoredListenScript } from './listen-recordings';

/**
 * The doctor's manifest of a live note (R1-25 P2a; server plan §3.3 as changed by v2 H3): their depth's variant of each
 * section, which sections are recorded in each voice, the files, and the time of every sentence and cue. Readiness is
 * per section: a voice plays what is ready, and a question file that is missing never blocks it (the cue has no clip and
 * the app shows the check on screen). Pure; the server reads the rows and passes them in.
 */

type Ms = [number, number];
/** A recording row as the manifest needs it. */
export interface RecordingFacts {
  status: 'pending' | 'recording' | 'ready' | 'failed';
  bytes: number | null;
  durationMs: number | null;
  timings: Record<string, Ms> | null;
}

export interface ManifestInput {
  slug: string;
  version: number;
  lexiconHash: string;
  script: StoredListenScript;
  /** The doctor's depth (`depthIn`): a segment the note serves, or null (every block). */
  depth: Depth;
  /** The Standard voice's key; null when no Standard voice is bound on this server. */
  standardKey: string | null;
  recording: (key: string) => RecordingFacts | undefined;
  hash: (s: string) => string;
}

type Manifest = ListenManifest;
type Section = Manifest['sections'][number];

const readyFacts = (f: RecordingFacts | undefined): (RecordingFacts & { bytes: number; durationMs: number; timings: Record<string, Ms> }) | null =>
  f && f.status === 'ready' && f.bytes !== null && f.durationMs !== null && f.timings !== null ? (f as RecordingFacts & { bytes: number; durationMs: number; timings: Record<string, Ms> }) : null;

/** The script's version as the app compares it: topic version, rules version, lexicon. */
export const scriptVersion = (version: number, rulesVersion: number, lexiconHash: string): string => `v${version}.r${rulesVersion}.${lexiconHash.slice(0, 12)}`;

export function assembleManifest(m: ManifestInput): Manifest {
  const key = m.standardKey;
  const fileOf = (kind: 'section' | 'question' | 'phrases', contentHash: string) => {
    if (!key) return null;
    const k = recordingKey(m.hash, kind, contentHash, key);
    const f = readyFacts(m.recording(k));
    return f ? { path: listenFilePath(k), ...f } : null;
  };
  const questions = new Map(m.script.questions.map((q) => [q.id, q] as const));
  const phrases = fileOf('phrases', m.script.phrases.hash);

  const sections: Section[] = m.script.sections.map((s) => {
    const v = variantAt(s, m.depth);
    const said = sectionInput(v.items).sentences.length > 0;
    const file = said ? fileOf('section', v.hash) : null;
    // A section with nothing to say (only a check, say) is ready at once, with no file.
    const ready = key !== null && (!said || file !== null);
    const t = file?.timings ?? {};
    let last = 0;
    const sentences: Section['sentences'] = [];
    const cues: Section['cues'] = [];
    for (const i of v.items) {
      if (i.kind === 'sentence' || i.kind === 'line') {
        const at = ready && t[i.id] ? { standard: t[i.id]! } : {};
        if (t[i.id]) last = t[i.id]![1];
        if (i.kind === 'line') sentences.push({ id: i.id, block: i.block, line: true, at });
        else
          sentences.push({
            id: i.id,
            block: i.block,
            ...(i.part !== undefined ? { part: i.part } : {}),
            ...(i.cell !== undefined ? { cell: i.cell } : {}),
            ...(i.range ? { range: i.range } : {}),
            ...(i.reveals !== undefined ? { reveals: i.reveals } : {}),
            ...(i.reveal ? { reveal: true as const } : {}),
            at,
          });
      } else if (i.kind === 'check') {
        // The app pauses where the sentence before the check ends; its clip only when the question file is recorded.
        const q = questions.get(i.questionId);
        const clip = q ? fileOf('question', q.hash) : null;
        cues.push({
          kind: 'check',
          block: i.block,
          questionId: i.questionId,
          keys: i.keys,
          at: ready ? { standard: last } : {},
          ...(clip ? { clip: { standard: { path: clip.path, bytes: clip.bytes, segments: clip.timings } } } : {}),
        });
      } else {
        cues.push({ kind: 'media', block: i.block, media: i.media, durationSec: i.durationSec, playable: i.playable, at: ready ? { standard: last } : {} });
      }
    }
    return {
      id: s.id,
      title: s.title,
      ready: { standard: ready },
      durationMs: ready ? { standard: file?.durationMs ?? 0 } : {},
      audio: file && ready ? { standard: { path: file.path, bytes: file.bytes } } : {},
      sentences,
      cues,
    };
  });

  const readyCount = sections.filter((s) => s.ready.standard).length;
  const state = !key ? 'unavailable' : phrases && readyCount === sections.length ? 'ready' : phrases && readyCount > 0 ? 'partial' : 'recording';
  return {
    slug: m.slug,
    version: m.version,
    scriptVersion: scriptVersion(m.version, m.script.rulesVersion, m.lexiconHash),
    voices: [
      { voice: 'standard', state, ready: readyCount, total: sections.length },
      // The teacher's voice comes with R1-25 P3; no server binds one yet.
      { voice: 'teacher', state: 'unavailable', ready: 0, total: 0 },
    ],
    default: 'standard',
    phrases: phrases ? { standard: { path: phrases.path, bytes: phrases.bytes, segments: phrases.timings } } : {},
    sections,
  };
}
